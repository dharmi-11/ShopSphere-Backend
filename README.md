# ShopSphere Backend

ShopSphere Backend is the REST API for the ShopSphere capstone project.
It is built with NestJS, TypeScript, PostgreSQL, JWT authentication, Swagger documentation, and TypeORM.

## Project Overview

This backend manages all core business logic for the store:

- User registration and login
- JWT authentication
- Role-based authorization
- Product catalog
- Categories
- Cart storage
- Checkout and orders
- Admin product management
- Admin order status updates

## Features

- NestJS modular architecture
- DTO-based input validation
- Password hashing with `bcryptjs`
- JWT guards and role guards
- Swagger API documentation
- Seed script for demo data
- Basic unit tests and e2e tests
- PostgreSQL-ready configuration for local and Render deployment

## Tech Stack

- NestJS 11
- TypeScript
- PostgreSQL
- TypeORM
- Swagger
- Jest
- Supertest

## Folder Structure

```text
src/
  admin/
  auth/
  cart/
  categories/
  common/
  config/
  orders/
  products/
  scripts/
  seed/
  users/
test/
```

## Installation Steps

```bash
npm install
```

## Environment Variables

Create a `.env` file using the sample below:

```env
PORT=4000
FRONTEND_URL=http://localhost:3000

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/shopsphere
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=shopsphere
DATABASE_SSL=false
DB_SYNCHRONIZE=true
DB_TYPE=postgres
RUN_SEED_ON_BOOT=false

JWT_SECRET=shopsphere-secret-key
JWT_EXPIRES_IN=7d
```

## How To Run Locally

1. Create a PostgreSQL database named `shopsphere`.
2. Add the environment variables.
3. Start the backend:

```bash
npm run start:dev
```

4. Seed demo data:

```bash
npm run seed
```

5. API will run at [http://localhost:4000/api](http://localhost:4000/api).

## API Documentation Link

- Swagger docs: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

## Seed Data

The seed script adds:

- Demo admin account
- Demo user account
- Sample categories
- Sample products

Demo credentials:

- Admin: `admin@shopsphere.com` / `Admin@123`
- User: `user@shopsphere.com` / `User@123`

## Testing Instructions

Run unit tests:

```bash
npm test
```

Run e2e tests:

```bash
npm run test:e2e
```

Run lint:

```bash
npm run lint
```

Build the backend:

```bash
npm run build
```

## Deployment Instructions

### Render

1. Push this folder to a repository named `ShopSphere-Backend`.
2. Create a new Web Service on Render.
3. Set the build command:

```bash
npm install && npm run build
```

4. Set the start command:

```bash
npm run start:prod
```

5. Add your Render PostgreSQL `DATABASE_URL`.
6. For a first demo deployment on Render, use the internal Render database URL, set `DATABASE_SSL=false`, `DB_SYNCHRONIZE=true`, and `RUN_SEED_ON_BOOT=true`.
7. Add `FRONTEND_URL` with your Vercel frontend URL.
8. Open Swagger after deploy at:

```text
https://your-render-url.onrender.com/api/docs
```

## Screenshots Placeholder

- Swagger docs screenshot
- Auth API screenshot
- Products API screenshot
- Orders API screenshot
- Admin API screenshot

## GitHub And Live Link Placeholders

- GitHub Repo: [https://github.com/dharmi-11/ShopSphere-Backend](https://github.com/dharmi-11/ShopSphere-Backend)
- Render Service URL: [https://shopsphere-backend-p3eu.onrender.com/api](https://shopsphere-backend-p3eu.onrender.com/api)
- Swagger URL: [https://shopsphere-backend-p3eu.onrender.com/api/docs](https://shopsphere-backend-p3eu.onrender.com/api/docs)

Deployment note:
The Render service URL has already been created. If the API is not responding yet, update the Render environment to use the internal database URL, set `DATABASE_SSL=false`, keep `DB_SYNCHRONIZE=true`, set `RUN_SEED_ON_BOOT=true`, and redeploy once.

## College-Friendly Explanation

This backend is easy to explain in viva because each module represents one real feature:

- `auth` handles register/login
- `users` handles profile data
- `products` handles product CRUD and filtering
- `cart` stores products selected by a user
- `orders` handles checkout and order history
- `admin` handles privileged management actions

The project also demonstrates important backend concepts like DTO validation, authentication, authorization, entity relationships, and REST API design.

## Viva-Friendly Project Summary

ShopSphere Backend is the logic and data layer of the project.
It receives requests from the frontend, validates input, checks permissions, reads and writes PostgreSQL data, secures routes with JWT, and documents the API with Swagger.
