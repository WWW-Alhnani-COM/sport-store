# API conventions

Base path: `/api/v1`.

- JSON request/response bodies.
- OpenAPI document exposed by the API host.
- Consistent Problem Details errors.
- Pagination: `page`, `pageSize`; bounded server-side.
- Money: amount and ISO currency code.
- Resource identifiers: UUID.
- UTC timestamps in ISO 8601.
- Admin endpoints require explicit authorization policies.

## Storefront endpoints

- `GET /api/v1/storefront/config`: public market and payment configuration.
- `GET /api/v1/categories`: active categories ordered by `sortOrder`.
- `GET /api/v1/categories/{slug}`: category details.
- `GET /api/v1/products`: published products with optional `category`, `search`, `minPrice`, `maxPrice`, `sort`, `page`, and `pageSize` query parameters.
- `GET /api/v1/products/{slug}`: published product details.

Product listing defaults to 12 records per page and is capped at 48. Supported sort values are `featured`, `price-asc`, `price-desc`, and `newest`. Search covers English and Arabic names/descriptions plus SKU.

## Database

The API applies pending EF Core migrations at startup when `ConnectionStrings:DefaultConnection` is configured. The initial catalog migration creates `categories` and `products` and seeds the four storefront categories. It does not seed fictitious products. Add real products through the admin/catalog management stage before expecting product cards to appear.

## Frontend configuration

Set `NEXT_PUBLIC_API_BASE_URL` on the frontend service to the API origin, for example `https://sport-store-api.onrender.com`. The API CORS allowlist can be configured with `Cors:AllowedOrigins` (array of origins). If not configured, it permits the Render storefront origin and local development origin.
