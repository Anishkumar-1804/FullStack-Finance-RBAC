# Finance Dashboard API Documentation

The Finance Dashboard API follows a RESTful architecture with JSON responses and JWT-based authentication.

---

## 🔐 Authentication

All request headers (except `/api/auth/register` and `/api/auth/login`) MUST include a valid JWT:

```http
Authorization: Bearer <your_jwt_token>
```

---

## 👤 Auth Endpoints

### `POST /api/auth/register` (Public / [authLimiter])
Register a new user.
- **Body**: `{ name, email, password, role? }`
- **Roles**: `VIEWER` (default), `ANALYST`, `ADMIN`

### `POST /api/auth/login` (Public / [authLimiter])
Get a JWT token for the user.
- **Body**: `{ email, password }`
- **Response**: `{ success, data: { token, user }, message }`

### `GET /api/auth/me` (Protected)
Verify token and get current user details.

---

## 📊 Record Endpoints (Owner-Scoped)

All record operations are strictly isolated by `userId`. Users can only access data they created.

### `GET /api/records` (Protected)
Fetch paginated and filtered records.
- **Query Params**:
  - `page`: Page number (default: 1)
  - `limit`: Records per page (default: 10)
  - `search`: Global search through Category and Notes.
  - `type`: `income` or `expense`
  - `category`: Filter by exact category.
  - `startDate`, `endDate`: Filter by date range (YYYY-MM-DD).
  - `minAmount`, `maxAmount`: Filter by amount range.

### `POST /api/records` (Protected / [ADMIN only])
Create a new record.
- **Body**: `{ category, amount, type, date, notes? }`

### `PUT /api/records/:id` (Protected / [ADMIN only])
Update an existing record (must own the record).

### `DELETE /api/records/:id` (Protected / [ADMIN only])
Soft-delete a record.

---

## 👥 User Endpoints (ADMIN only)

### `GET /api/users`
List all users in the system.

### `POST /api/users`
Create a new user manually.

### `PUT /api/users/:id`
Update user details or status (`ACTIVE`/`INACTIVE`).

### `DELETE /api/users/:id`
Soft-delete a user.

---

## 📈 Analytics Endpoints

### `GET /api/records/stats/summary`
Get high-level summary (Total Income, Total Expense, Net Balance).

### `GET /api/records/stats/trends`
Get weekly income vs expense trends.

### `GET /api/records/stats/category-split`
Get percentage split by category.

---

## 🛡️ Response Codes

- `200 OK`: Request successful.
- `201 Created`: Resource created successfully.
- `400 Bad Request`: Validation error or invalid input.
- `401 Unauthorized`: Missing or invalid token.
- `403 Forbidden`: Insufficient role permissions or accessing other user's data.
- `404 Not Found`: Resource not found.
- `429 Too Many Requests`: Rate limit exceeded.
- `500 Server Error`: Unexpected backend failure.
