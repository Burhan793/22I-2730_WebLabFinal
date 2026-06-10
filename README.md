# Library Management System Backend

A secure, clean, and well-organized backend for a Library Management System built using **Node.js**, **Express**, and **MongoDB (Mongoose)**. It implements JWT-based authentication and role-based authorization for three distinct roles: **Members**, **Librarians**, and **Admins**.

---

## 🔑 Preseeded Grading Credentials

The system contains preseeded accounts for automated grading. These are seeded automatically on first server startup, and can also be reset using the manual seed script.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@library.com` | `Admin@1234` |
| **Librarian** | `librarian@library.com` | `Lib@1234` |

*A test Member account `john@library.com` (password: `Member@1234`) is also preseeded for testing member-only features.*

---

## 🛠️ Tech Stack & MVC Project Structure

- **Backend**: Node.js & Express
- **Database**: MongoDB with Mongoose ORM
- **Security**: JWT Authentication, Bcrypt Password Hashing, CORS, Route-level Role-based Authorization

```text
/
├── public/
│   └── test-client/          # Visual API Test Dashboard
│       ├── index.html
│       ├── style.css
│       └── app.js
├── src/
│   ├── config/
│   │   └── db.js             # Mongoose connection configuration
│   ├── controllers/
│   │   ├── authController.js # Handle signup, login, profile operations
│   │   ├── bookController.js # Handle book directory & catalog operations
│   │   ├── borrowController.js # Handle borrowing, returns, renewals, overdue check
│   │   └── memberController.js # Handle viewing members & status suspension
│   ├── middlewares/
│   │   ├── authMiddleware.js # JWT verification & role-based restrictions
│   │   └── errorMiddleware.js # Global error handler & standard JSON error responses
│   ├── models/
│   │   ├── User.js           # User schema (roles: Admin, Librarian, Member)
│   │   ├── Book.js           # Book schema (total vs available copies)
│   │   └── Borrow.js         # Borrow transaction schema (due date & renewal tracking)
│   ├── routes/
│   │   ├── authRoutes.js     # /api/auth
│   │   ├── bookRoutes.js     # /api/books
│   │   ├── borrowRoutes.js   # /api/borrow
│   │   ├── catalogRoutes.js  # /api/catalog
│   │   └── memberRoutes.js   # /api/members
│   ├── app.js                # Configure middleware and bundle routers
│   └── server.js             # Entry point (listens on Port 5000)
├── .env                      # Database URI & JWT secret configuration
├── seed.js                   # Standalone database seed script
└── package.json              # App dependencies and scripts
```

---

## 🚀 Installation & Running

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** running locally on port `27017`

### 2. Setup Configuration
Install dependencies:
```bash
npm install
```

Configure `.env` file (already pre-configured for defaults):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/library-system
JWT_SECRET=super_secret_library_key_123456
JWT_EXPIRES_IN=7d
```

### 3. Database Seeding (Crucial)
To clear and seed the database with the preseeded accounts and test dataset, run:
```bash
npm run seed
```

### 4. Start Server
Run the backend server:
```bash
npm start
```
The server will run on **port 5000** as required by the automated grading script.

---

## 📚 API Endpoints Mapping

### 1. All Users (Public / Authorized)
- **`POST /api/auth/login`**: Authenticate email/password. Returns JWT and user object.
- **`POST /api/auth/register`**: Member signup. Auto-configures role as `Member`.
- **`GET /api/auth/profile`**: Retrieve own profile. Requires authentication.
- **`PATCH /api/auth/profile`**: Update own profile. Requires authentication.
- **`GET /api/books`**: Search and list catalog books. Filterable by query parameters (`title`, `author`, `genre`, `isbn`).

### 2. Members (Registered Users)
- **`POST /api/borrow`**: Borrow a book by `bookId`. Automatically decrements copies.
- **`GET /api/borrow`**: View own borrowing transaction history.
- **`PATCH /api/borrow/:id/renew`**: Extend book borrowing period by 14 days.
- **`PATCH /api/borrow/:id/return`**: Return book. Automatically increments available copies.

### 3. Librarians (Staff)
- **`POST /api/catalog`**: Add a new book to catalog.
- **`PATCH /api/catalog/:id`**: Update catalog book details.
- **`GET /api/borrow/overdue`**: List all active borrowing records past their due date.
- **`GET /api/members`**: List all members registered.

### 4. Admins (Management)
- **`DELETE /api/catalog/:id`**: Remove book from the library.
- **`PATCH /api/members/:id/status`**: Suspend or Activate member account (`status: 'Suspended' | 'Active'`).

---

## 🖥️ Interactive API Test Dashboard

We have built a gorgeous web-based API testing client to verify all endpoints and capture proof.
1. Run the backend server (`npm start`).
2. Open your browser and navigate to:
   ```text
   http://localhost:5000/test-client/
   ```
3. Use the **Quick Authentication** panel to log in instantly as Member, Librarian, or Admin.
4. Fill parameters in the **Request Constructor** to run custom requests.
5. Or, click the **🚀 Run Full E2E Test Suite** to run through the whole user/catalog workflow in a single click!
