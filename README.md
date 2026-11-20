# E-Commerce CMS

An e-commerce management system organized as a monorepo.

## Repository Structure

- `frontend/cms/` - Angular 21 CMS application
- `backend/` - .NET backend and tests
- `docs/` - Project-wide documentation
- `CLAUDE.md` - Project instructions

## Technologies

- Frontend: Angular 21, TypeScript, Signals
- Backend: .NET, C#, ASP.NET Core

## Getting Started

### Frontend

```bash
cd frontend/cms
npm install
npx ng serve
```

### Backend

```bash
dotnet restore backend/ECommerce.slnx
dotnet build backend/ECommerce.slnx
```

## Documentation

- Project-wide: `docs/`
- Frontend-specific: `frontend/cms/docs/`
