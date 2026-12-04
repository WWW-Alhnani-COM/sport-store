# API conventions

Base path: `/api/v1`.

- JSON request/response bodies.
- OpenAPI document exposed by the API host.
- Consistent Problem Details errors.
- Pagination: `page`, `pageSize`; bounded server-side.
- Money: `{ amount, currency }`.
- Resource identifiers: UUID.
- UTC timestamps in ISO 8601.
- Admin endpoints require explicit authorization policies.

Initial endpoint reserved: `GET /api/v1/storefront/config`.
Health endpoint: `GET /health`.
