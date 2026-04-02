# Finance Data Processing and Access Control Backend

A backend API for a finance dashboard system with role-based access control, financial record management, and dashboard analytics.

---

## Tech Stack

| Layer      | Choice                        |
|------------|-------------------------------|
| Runtime    | Node.js                       |
| Framework  | Express.js                    |
| Database   | SQLite via sql.js (pure JS)   |
| Auth       | JWT (jsonwebtoken)            |
| Hashing    | bcryptjs                      |
| Validation | Zod                           |

---

## Project Structure

```
finance-backend/
├── src/
│   ├── app.js                  # Entry point
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── record.routes.js
│   │   └── dashboard.routes.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── record.controller.js
│   │   └── dashboard.controller.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── record.service.js
│   │   └── dashboard.service.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   └── utils/
│       ├── db.js               # SQLite connection + helpers
│       └── seed.js             # Seed initial data
├── data/
│   └── finance.db              # SQLite database file
├── .env
└── package.json
```

---

## Setup Instructions

### 1. Clone / Download the project

```bash
cd finance-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your `.env` file

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="finance_super_secret_key_2024"
PORT=3000
```

### 4. Seed the database

```bash
npm run seed
```

This creates 3 default users and 8 sample financial records.

### 5. Start the server

```bash
npm start
# or for development with auto-reload:
npm run dev
```

Server runs on: `http://localhost:3000`

---

## Default Users (after seed)

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| ADMIN   | admin@finance.com        | admin123    |
| ANALYST | analyst@finance.com      | analyst123  |
| VIEWER  | viewer@finance.com       | viewer123   |

---

## API Reference

All protected routes require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <token>
```

---

### Auth

| Method | Endpoint             | Access | Description       |
|--------|----------------------|--------|-------------------|
| POST   | /api/auth/register   | Public | Register new user |
| POST   | /api/auth/login      | Public | Login, get token  |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "VIEWER"
}
```

**Login body:**
```json
{
  "email": "admin@finance.com",
  "password": "admin123"
}
```

---

### Users

| Method | Endpoint         | Access | Description            |
|--------|------------------|--------|------------------------|
| GET    | /api/users/me    | All    | Get own profile        |
| GET    | /api/users       | ADMIN  | List all users         |
| GET    | /api/users/:id   | ADMIN  | Get user by ID         |
| PATCH  | /api/users/:id   | ADMIN  | Update user role/status|
| DELETE | /api/users/:id   | ADMIN  | Deactivate user        |

**Update user body (all optional):**
```json
{
  "name": "New Name",
  "role": "ANALYST",
  "isActive": false
}
```

---

### Financial Records

| Method | Endpoint           | Access              | Description              |
|--------|--------------------|---------------------|--------------------------|
| GET    | /api/records       | VIEWER, ANALYST, ADMIN | List records (paginated) |
| GET    | /api/records/:id   | VIEWER, ANALYST, ADMIN | Get single record        |
| POST   | /api/records       | ADMIN               | Create record            |
| PATCH  | /api/records/:id   | ADMIN               | Update record            |
| DELETE | /api/records/:id   | ADMIN               | Soft delete record       |

**Query filters for GET /api/records:**
```
?type=INCOME
?category=Salary
?startDate=2024-01-01
?endDate=2024-12-31
?page=1&limit=10
```

**Create/Update record body:**
```json
{
  "amount": 5000,
  "type": "INCOME",
  "category": "Salary",
  "date": "2024-01-15",
  "notes": "Monthly salary"
}
```

---

### Dashboard

All dashboard routes require **ANALYST** or **ADMIN** role.

| Method | Endpoint                        | Description               |
|--------|---------------------------------|---------------------------|
| GET    | /api/dashboard/summary          | Total income, expenses, net balance |
| GET    | /api/dashboard/categories       | Totals grouped by category |
| GET    | /api/dashboard/trends/monthly   | Monthly income vs expense  |
| GET    | /api/dashboard/trends/weekly    | Weekly income vs expense   |
| GET    | /api/dashboard/recent           | Recent transactions        |

**Example summary response:**
```json
{
  "success": true,
  "data": {
    "totalIncome": 13500,
    "totalExpenses": 1400,
    "netBalance": 12100,
    "totalRecords": 8
  }
}
```

---

## Role Permissions Summary

| Action                    | VIEWER | ANALYST | ADMIN |
|---------------------------|--------|---------|-------|
| Login / Register          | ✅     | ✅      | ✅    |
| View own profile          | ✅     | ✅      | ✅    |
| View financial records    | ✅     | ✅      | ✅    |
| View dashboard analytics  | ❌     | ✅      | ✅    |
| Create / Edit / Delete records | ❌ | ❌     | ✅    |
| Manage users              | ❌     | ❌      | ✅    |

---

## Assumptions Made

1. **Soft deletes** are used for both records and users — data is never permanently removed.
2. **Roles** are fixed at three levels: VIEWER, ANALYST, ADMIN.
3. **Pagination** defaults to page 1, limit 10 for record listing.
4. **Dashboard** is restricted to ANALYST and ADMIN since it contains aggregated insights.
5. **SQLite via sql.js** was chosen for zero-setup simplicity; easily swappable for PostgreSQL or MySQL.
6. **JWT expiry** is set to 7 days for convenience in development.
7. An admin **cannot delete themselves** to prevent accidental lockout.

---

## Error Response Format

All errors follow this format:
```json
{
  "success": false,
  "message": "Descriptive error message"
}
```

Validation errors include field-level details:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["Invalid email address"],
    "amount": ["Amount must be positive"]
  }
}
```

---

## Scripts

```bash
npm start       # Start production server
npm run dev     # Start with nodemon (auto-reload)
npm run seed    # Seed database with test data
```
