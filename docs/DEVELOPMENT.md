# Development setup

## Prerequisites
- Node.js 22 or newer and pnpm.
- .NET SDK 10.
- PostgreSQL 16 or newer.

## Frontend
```bash
cd frontend
pnpm install
pnpm dev
```

## Backend
```bash
cd backend
dotnet restore SportStore.sln
dotnet run --project src/SportStore.Api
```

Configure `ConnectionStrings__DefaultConnection` through environment variables. Do not commit `.env` files or credentials.

## Current status
This is the initial foundation scaffold. The frontend shell and initial API/domain/database structure are present. Authentication, full catalog workflows, admin, checkout, payment provider, and production tests remain to be implemented.
