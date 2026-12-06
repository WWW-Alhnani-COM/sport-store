using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace SportStore.Api;

public static class ImageKitUploadEndpoints
{
    private const long MaxImageBytes = 10 * 1024 * 1024;
    private static readonly HashSet<string> AllowedFolders = new(StringComparer.OrdinalIgnoreCase)
    {
        "products", "categories", "banners", "store"
    };

    public static RouteGroupBuilder MapImageKitUploads(this RouteGroupBuilder admin)
    {
        admin.MapPost("/uploads/images", async (
            IFormFile file,
            [FromForm] string folder,
            IConfiguration configuration,
            IHttpClientFactory clients,
            CancellationToken cancellationToken) =>
        {
            var privateKey = configuration["ImageKit:PrivateKey"];
            if (string.IsNullOrWhiteSpace(privateKey))
                return Results.Problem("Image upload is not configured on the API server.", statusCode: 503);

            if (file is null || file.Length <= 0 || file.Length > MaxImageBytes)
                return Results.BadRequest(new { message = "Choose an image smaller than 10 MB." });

            if (!AllowedFolders.Contains(folder))
                return Results.BadRequest(new { message = "Invalid image destination." });

            await using var input = file.OpenReadStream();
            var header = new byte[12];
            var headerLength = await input.ReadAsync(header.AsMemory(0, header.Length), cancellationToken);
            var detectedType = DetectImageType(header, headerLength);
            if (detectedType is null)
                return Results.BadRequest(new { message = "Only valid JPEG, PNG, WebP or GIF images are supported." });

            input.Position = 0;
            var safeName = SanitizeFileName(file.FileName, detectedType.Value.Extension);
            using var form = new MultipartFormDataContent();
            var fileContent = new StreamContent(input);
            fileContent.Headers.ContentType = new MediaTypeHeaderValue(detectedType.Value.ContentType);
            form.Add(fileContent, "file", safeName);
            form.Add(new StringContent(safeName), "fileName");
            form.Add(new StringContent("/sport-store/" + folder.ToLowerInvariant()), "folder");
            form.Add(new StringContent("true"), "useUniqueFileName");

            using var request = new HttpRequestMessage(HttpMethod.Post, "https://upload.imagekit.io/api/v1/files/upload")
            {
                Content = form
            };
            var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes(privateKey + ":"));
            request.Headers.Authorization = new AuthenticationHeaderValue("Basic", credentials);

            try
            {
                using var response = await clients.CreateClient("ImageKit").SendAsync(request, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
                var responseBody = await response.Content.ReadAsStringAsync(cancellationToken);
                if (!response.IsSuccessStatusCode)
                {
                    var providerMessage = "ImageKit rejected the upload.";
                    try
                    {
                        using var errorJson = JsonDocument.Parse(responseBody);
                        if (errorJson.RootElement.TryGetProperty("message", out var message) && message.ValueKind == JsonValueKind.String)
                            providerMessage = message.GetString() ?? providerMessage;
                    }
                    catch { }
                    return Results.Problem(providerMessage, statusCode: StatusCodes.Status502BadGateway);
                }

                using var json = JsonDocument.Parse(responseBody);
                var root = json.RootElement;
                if (!root.TryGetProperty("url", out var url) || url.ValueKind != JsonValueKind.String ||
                    !Uri.TryCreate(url.GetString(), UriKind.Absolute, out var parsedUrl) || parsedUrl.Scheme != Uri.UriSchemeHttps)
                    return Results.Problem("ImageKit returned an invalid image URL.", statusCode: StatusCodes.Status502BadGateway);

                var fileId = root.TryGetProperty("fileId", out var id) ? id.GetString() : null;
                return Results.Ok(new { url = parsedUrl.ToString(), fileId });
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception)
            {
                return Results.Problem("The image upload service is temporarily unavailable.", statusCode: StatusCodes.Status502BadGateway);
            }
        })
        .WithName("UploadAdminImage")
        .WithMetadata(new Microsoft.AspNetCore.Mvc.RequestSizeLimitAttribute(MaxImageBytes + 1024 * 1024))
        // This API authenticates admin uploads with an explicit Bearer/X-Admin-Key header,
        // not browser cookies. Disable form antiforgery token enforcement for this endpoint.
        .DisableAntiforgery();

        return admin;
    }

    private static (string ContentType, string Extension)? DetectImageType(byte[] bytes, int length)
    {
        if (length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF)
            return ("image/jpeg", ".jpg");
        if (length >= 8 && bytes.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }))
            return ("image/png", ".png");
        if (length >= 12 && Encoding.ASCII.GetString(bytes, 0, 4) == "RIFF" && Encoding.ASCII.GetString(bytes, 8, 4) == "WEBP")
            return ("image/webp", ".webp");
        if (length >= 6 && (Encoding.ASCII.GetString(bytes, 0, 6) == "GIF87a" || Encoding.ASCII.GetString(bytes, 0, 6) == "GIF89a"))
            return ("image/gif", ".gif");
        return null;
    }

    private static string SanitizeFileName(string? originalName, string extension)
    {
        var name = Path.GetFileNameWithoutExtension(originalName ?? "image");
        var safe = new string(name.Where(char.IsAsciiLetterOrDigit).Take(60).ToArray());
        if (string.IsNullOrWhiteSpace(safe)) safe = "image";
        return safe + "-" + Guid.NewGuid().ToString("N")[..8] + extension;
    }
}
