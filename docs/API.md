# API conventions

Base path: `/api/v1`. JSON bodies, Problem Details errors, UUID identifiers, UTC timestamps, and bounded pagination.

## Public storefront
- `GET /storefront/config`
- `GET /categories`, `GET /categories/{slug}`
- `GET /products` with optional `category`, `search`, `minPrice`, `maxPrice`, `sort`, `page`, and `pageSize`.
- `GET /products/{slug}`

## Admin authentication
Admin endpoints are under `/api/v1/admin` and require `X-Admin-Key`. Configure `Admin__ApiKey` on the API host with a random value of at least 32 characters. Until configured, endpoints return HTTP 503; missing or invalid keys return HTTP 401. Never commit the key or expose it through a `NEXT_PUBLIC_*` variable.

## Product management
- `GET /admin/categories`, `GET /admin/products`
- `POST /admin/products`, `PUT /admin/products/{id}`, `DELETE /admin/products/{id}`

Manage bilingual names/descriptions, slug, SKU, image URL, price/currency, stock quantity, category, featured and publish state. Products with inventory history cannot be hard-deleted; unpublish them instead.

## Inventory operations
- `GET /admin/inventory/movements?take=100`
- `POST /admin/inventory/adjustments`

Adjustment body: `{ "productId": "uuid", "quantityChange": 5, "reason": "Restock", "note": "Optional note" }`. Positive values add stock; negative values remove stock. Zero adjustments and negative resulting stock are rejected. Each accepted adjustment writes an immutable movement record with the resulting stock balance.

## Customer cart and orders
- `GET /account/cart` returns the signed-in customer cart with current product/variant pricing.
- `PUT /account/cart` replaces the signed-in customer cart; accepts `{ "items": [{ "productId": "uuid", "variantId": "uuid-or-null", "quantity": 1 }] }`. Guest carts remain in the browser and merge into the account cart after sign-in.
- `POST /checkout` validates customer, address, current product and variant stock, and coupon rules; creates an order with `PendingPayment`, updates stock, and stores shipping details.

## Orders
- `GET /admin/orders?status=Pending`
- `PUT /admin/orders/{id}/status` with `{ "status": "Processing" }`

Supported order states: Pending, Processing, Shipped, Delivered, Cancelled. Order and order-item tables are now prepared for checkout integration. No public order-creation or checkout endpoint is exposed yet; orders will remain empty until customer identity and secure checkout are implemented. Payment is still disabled and the payment status default is `PendingPayment`.

## Database and frontend
The API applies EF Core migrations at startup when `ConnectionStrings:DefaultConnection` is configured. The initial migration seeds categories only, not sample products. Set `NEXT_PUBLIC_API_BASE_URL` on the frontend service to the API origin and configure `Cors:AllowedOrigins` if needed.

## Frontend routes
- `/admin`: product management.
- `/admin/operations`: inventory adjustments, movement history, and order status operations.
- `/account`: customer sign-in, registration, profile, and order summary.
- `/account/addresses`, `/account/orders`, `/account/orders/[id]`: customer address book and order history.
- `/cart`, `/checkout`, `/favorites`: browser guest cart with signed-in cart/favorites synchronization and order placement.
