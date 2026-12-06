# Admin operations and database persistence

The admin API uses the configured PostgreSQL database through Entity Framework Core.

## Required API environment variables

Configure these on the `sport-store-api` Render service:

- `Admin__Email`: `admin@admin.com`
- `Admin__Password`: a strong password chosen and stored privately in Render.
- `Admin__TokenSecret`: a cryptographically random secret with at least 64 characters.

Do not commit these values to Git or place them in frontend environment variables. The login endpoint issues an eight-hour signed admin session token. The frontend stores only that token in session storage; the password is never stored.

## Database-backed admin functions

- Catalog, categories, product variants, images and inventory movements.
- Orders, order status changes, customers, coupons, content pages, banners and store settings.
- Admin audit records for every non-read admin API request.
- Customer notifications, broadcast from the admin notification center and generated for order receipt/status changes.
- Customer notification inbox and mark-as-read API.

## Endpoints

- `POST /api/v1/admin/auth/login`
- `GET /api/v1/admin/audit-logs`
- `GET /api/v1/admin/notifications`
- `POST /api/v1/admin/notifications/broadcast`
- `GET /api/v1/account/notifications`
- `PUT /api/v1/account/notifications/{notificationId}/read`

The EF Core migration `20261206040000_AdminAuditAndNotifications` creates `admin_audit_logs` and `store_notifications`. The API applies pending migrations on startup.
