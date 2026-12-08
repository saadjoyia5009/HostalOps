# HostelOps

HostelOps is a responsive hostel-management application for students and hostel staff. This repository is initialized for the module-by-module implementation defined in the project specification.

## Technology stack

- **Client:** React 18, Vite, TypeScript, Tailwind CSS, React Router, Redux Toolkit, TanStack Query, Axios
- **Server:** Node.js, Express, TypeScript, Mongoose
- **Database:** MongoDB Atlas
- **Testing:** Jest, ts-jest, Supertest

## Structure

```text
frontend/  React application
server/    Express API
  src/modules/    Feature modules and future GoF pattern implementations
  src/core/       Cross-cutting application services
  src/middlewares/
```

## Prerequisites

- Node.js 20 or later
- npm 10 or later
- A MongoDB Atlas connection string for database-backed modules

## Install

Install each application independently:

```bash
cd frontend && npm install
cd ../server && npm install
```

## Environment

Create local environment files from the templates. Do not commit either `.env` file.

```bash
cp frontend/.env.example frontend/.env
cp server/.env.example server/.env
```

Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` in `server/.env` before building database-backed modules. The server can start without `MONGODB_URI` during foundation work, but database operations are unavailable.

## Run

In separate terminals:

```bash
cd frontend && npm run dev
cd server && npm run dev
```

The API health endpoint is available at `GET http://localhost:5001/api/health`.

## Verification commands

```bash
cd frontend && npm run typecheck && npm run lint && npm run build
cd server && npm run typecheck && npm run build && npm run test
```

## Current scope

This initialization intentionally contains no authentication, dashboard, room, billing, payment, complaint, or GoF pattern business implementation. Those are future authorized modules.
# HostalOps
