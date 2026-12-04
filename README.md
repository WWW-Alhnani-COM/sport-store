# SPORT STORE

Independent global sports-commerce platform.

## Architecture
- `frontend`: Next.js App Router, React, TypeScript, Tailwind CSS, Motion.
- `backend`: ASP.NET Core 10 Web API, modular-monolith solution structure.
- `database`: PostgreSQL on Neon.
- `docs`: architecture, API conventions, security and delivery plan.

## Product decisions
- Brand palette: Black `#101010`, White `#FFFFFF`, Lime `#B7F36B`, Gray `#777777`.
- Market: Global. Store currency and locale are configuration-driven; no single currency is hard-coded.
- Payments: deferred. Payment domain and order states are prepared for a later provider integration.
- Hosting: Render.
- Database backups: encrypted daily PostgreSQL dumps are designed to be stored in the `database-backups` branch. See [Database backup and restore](docs/DATABASE_BACKUPS.md).

## Local development
See `docs/DEVELOPMENT.md`. The .NET SDK 10 and Node.js 22+ are required.
