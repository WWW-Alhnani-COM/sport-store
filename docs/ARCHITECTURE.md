# Architecture decision record

## Chosen architecture
A modular monolith using ASP.NET Core 10 and PostgreSQL. This keeps transactions and deployment straightforward while preserving clear module boundaries. Split services only when independent scaling or operational ownership justifies it.

## Global commerce rules
- Store money as decimal amount plus ISO 4217 currency code; never assume one global currency.
- Store timestamps in UTC and format in the customer's locale.
- Country, language, tax, shipping, and currency settings must be configurable.
- Payment integration is deferred; orders must support `PendingPayment` without treating an unpaid order as paid.
- Product variants own SKU and inventory quantities; stock changes must be recorded in an immutable movement ledger.

## Backend modules
Identity, Catalog, Pricing, Inventory, Cart, Orders, Payments, Shipping, Promotions, Reviews, Notifications, Content, Reporting, Administration.

## Security baseline
Use ASP.NET Core Identity, role/policy authorization, secure HttpOnly cookies or a carefully managed token flow, rate limits, input validation, audit events, secrets in environment variables, and server-side price/stock validation. Never trust client-supplied totals.
