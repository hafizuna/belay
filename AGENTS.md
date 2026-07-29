# Agent guidelines for Belay Homes

- Monorepo: `frontend/` (Vite + React SPA) and `backend/` (Express + Prisma + MySQL)
- Do not commit `.env` files or uploaded media
- Admin CMS content is stored in MySQL via the backend API
- Property type-specific fields are defined in `frontend/src/config/propertyTypeFields.ts`
- Frontend routing uses `react-router-dom` (not TanStack Start)
