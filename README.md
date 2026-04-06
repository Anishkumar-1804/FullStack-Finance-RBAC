# Finance Dashboard – Analytics & Access Control

A professional, secure, and production-ready finance management dashboard with role-based access control (RBAC), real-time analytics, and financial health insights.

---

## 🌟 Professional Features

### 🔐 Security & Access Control
- **JWT Authentication**: Secure token-based authentication for all sessions.
- **Strict Data Isolation**: Every database query is automatically scoped by `userId`. Users can only see and manage their own data.
- **API Rate Limiting**: Global rate limiting to prevent DoS attacks and specialized `authLimiter` for login/signup to prevent brute-force/credential stuffing.
- **Input Validation**: Robust server-side validation using Joi for all incoming data.
- **Role-Based Access Control (RBAC)**:
    - **VIEWER**: Dashboard summary and charts only.
    - **ANALYST**: Dashboard + Read-only access to Records + Financial Insights.
    - **ADMIN**: Full access including User Management and Record CRUD.

### 💾 Data Integrity
- **Soft Delete (Paranoid Mode)**: Records and Users are never permanently deleted from the database. They are "soft-deleted" using Sequelize's paranoid mode, allowing for data recovery and audit trails.
- **Dialect Agnostic**: Optimized for both **SQLite** (development) and **MySQL** (production) with dialect-aware SQL logic for complex analytics.

### 📊 Advanced Data Management
- **Server-Side Pagination**: Efficiently handle thousands of records with offset-based pagination.
- **Global Search**: Search through categories and notes using advanced query filtering.
- **Dynamic Filtering**: Filter by type, category, date range, and amount.

---

## 🚀 Quick Start (Zero-Config SQLite)

1.  **Install Dependencies**
    ```bash
    # Install root dependencies (Frontend)
    npm install

    # Install backend dependencies
    cd backend
    npm install
    ```

2.  **Setup Environment**
    Create a `.env` file in the `backend` directory:
    ```env
    PORT=1567
    JWT_SECRET=your_super_secret_key
    DB_DIALECT=sqlite
    DB_STORAGE=database.sqlite
    ```

3.  **Initialize Database & Seed**
    ```bash
    # Default Admin: admin@finance.local / Admin@123
    npm run seed
    ```

4.  **Start the Application**
    ```bash
    # In one terminal (Backend)
    cd backend
    npm run dev

    # In another terminal (Frontend)
    npm run dev
    ```
    Visit **[http://localhost:1566](http://localhost:1566)**.

---

## 🧪 Testing

The application includes automated integration tests using **Jest** and **Supertest**.

```bash
cd backend
npm test
```

---

## 🛠️ Project Architecture

```
backend/
├── src/
│   ├── config/      # Database & Sequelize configuration
│   ├── controllers/ # Request handlers (Record, User, Auth)
│   ├── middleware/  # Auth, Roles, Rate Limiting, Error Handling
│   ├── models/      # Sequelize Data Models (User, Record)
│   ├── routes/      # Express API route definitions
│   ├── services/    # Business logic layer (The "Brain")
│   ├── utils/       # Helpers (Responses, JWT)
│   └── validations/ # Joi Schemas
└── tests/           # Integration tests
```

---

## 📖 API Documentation

Detailed API documentation can be found in [API_DOCS.md](./API_DOCS.md).

Developed with ❤️ for high-integrity finance management.
