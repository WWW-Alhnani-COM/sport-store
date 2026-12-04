# API conventions

Base path: `/api/v1`. JSON bodies, Problem Details errors, UUID identifiers, UTC timestamps, and bounded pagination.

## Public storefront
- `GET /storefront/config`
- `GET /categories`, `GET /categories/{slug}`
- `GET /products` with optional `category`, `search`, `minPrice`, `maxPrice`, `sort`, `page`, and `pageSize`.
- `GET /products/{slug}`

## Admin catalog
Admin endpoints are under `/api/v1/admin` and require the `X-Admin-Key` header.
- `GET /categories`
- `GET /products` (includes unpublished products)
- `POST /products`
- `PUT /products/{id}`
- `DELETE /products/{id}`

Configure `Admin__ApiKey` on the API host with a randomly generated value of at least 32 characters. Until configured, admin endpoints return HTTP 503; invalid or missing keys return HTTP 401. The frontend admin route is `/admin` and stores the entered key in tab-scoped session storage only. Rotate the key by updating the Render environment variable and redeploying the API. Do not commit the key to source control or expose it in a public build variable.

Product management includes bilingual names/descriptions, slug, SKU, image URL, price/currency, stock quantity, category, featured flag, and publish state. Deletion is permanent; use the publish toggle to hide a product without deleting it.

## Database and frontend
The API applies EF Core migrations at startup when `ConnectionStrings:DefaultConnection` is configured. The initial migration seeds categories only, not sample products.
Set `NEXT_PUBLIC_API_BASE_URL` on the frontend service to the API origin. Configure `Cors:AllowedOrigins` if the storefront origin differs from the default Render origin.
