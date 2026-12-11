# Expense Approval System

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** application for managing employee expense requests with role-based access control. Employees can submit and track expenses, managers can review and approve or reject requests, and admins can manage users and roles.

<!-- Technology Badges -->
<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
</p>

---

## Screenshots

### Authentication

#### Login

![Login Page](./screenshots/login.png)

#### Register

![Register Page](./screenshots/register.png)

---

### Admin Dashboard

#### Overview

![Admin Overview](./screenshots/admin-overview.png)

#### Expenses

![Admin Expenses](./screenshots/admin-expenses.png)

#### Approvals

![Admin Approvals](./screenshots/admin-approvals.png)

#### Team

![Admin Team](./screenshots/admin-team.png)

#### New Expense

![Admin New Expense](./screenshots/admin-new-expense.png)

---

### Manager Dashboard

#### Overview

![Manager Overview](./screenshots/manager-overview.png)

#### Expenses

![Manager Expenses](./screenshots/manager-expenses.png)

#### Approvals

![Manager Approvals](./screenshots/manager-approvals.png)

#### New Expense

![Manager New Expense](./screenshots/manager-new-expense.png)

---

### Employee Dashboard

#### Overview

![Employee Overview](./screenshots/employee-overview.png)

#### Expenses

![Employee Expenses](./screenshots/employee-expenses.png)

#### New Expense

![Employee New Expense](./screenshots/employee-new-expense.png)

---

## Features

### Authentication & Authorization

- Secure user registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.

### Employee

- Submit new expense requests.
- View submitted expenses and their status.
- Edit or delete pending expense requests.
- Track approval and rejection status.

### Manager

- View expense requests.
- Approve or reject submitted expenses.
- Add a rejection reason.

### Admin

- View registered users.
- Manage user roles.
- Access expense management features.

### Additional Features

- Responsive user interface.
- RESTful API architecture.
- MongoDB database integration.
- Protected routes and API endpoints.
- Seed script for demo users and expenses.

---

## Tech Stack

| Technology         | Purpose                             |
| ------------------ | ----------------------------------- |
| React.js           | Frontend UI                         |
| Vite               | Frontend development and build tool |
| Node.js            | Backend runtime                     |
| Express.js         | REST API                            |
| MongoDB            | Database                            |
| Mongoose           | MongoDB object modeling             |
| JWT                | Authentication                      |
| bcryptjs           | Password hashing                    |
| Axios              | HTTP requests                       |
| React Router       | Frontend routing                    |
| Helmet             | HTTP security headers               |
| express-rate-limit | API rate limiting                   |

---

## Project Structure

```text
expense-approval-system-mern/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS)
- npm
- MongoDB (local installation or MongoDB Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/ajinkya029/expense-approval-system-mern.git

cd expense-approval-system-mern
```

### 2. Setup Backend

```bash
cd server

npm install
```

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/expense_approval
JWT_SECRET=your_generated_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Generate a secure JWT secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Seed the Database

Run the following command from the `server` directory:

```bash
npm run seed
```

This creates demo users and sample expense records.

**Note:** The seed script resets the seeded collections. Do not run it against a production database.

### 4. Start Backend Server

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Setup Frontend

Open another terminal:

```bash
cd client

npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## Demo Credentials

Use these accounts to explore the different roles.

| Role     | Email                | Password     |
| -------- | -------------------- | ------------ |
| Admin    | admin@example.com    | Password123! |
| Manager  | manager@example.com  | Password123! |
| Employee | employee@example.com | Password123! |

---

## Expense Approval Workflow

```text
Employee
   |
   | Submit Expense
   v
Pending Request
   |
   v
Manager Review
   |
   +-------------------+
   |                   |
   v                   v
Approved             Rejected
```

---

## API Overview

Base URL:

```text
http://localhost:5000/api
```

| Method | Endpoint               | Description               |
| ------ | ---------------------- | ------------------------- |
| POST   | `/auth/register`       | Register a user           |
| POST   | `/auth/login`          | Login                     |
| GET    | `/auth/me`             | Get current user          |
| GET    | `/expenses`            | Get expenses              |
| POST   | `/expenses`            | Create expense            |
| PUT    | `/expenses/:id`        | Update expense            |
| DELETE | `/expenses/:id`        | Delete expense            |
| PATCH  | `/expenses/:id/review` | Approve or reject expense |
| GET    | `/users`               | Get users (Admin)         |
| PATCH  | `/users/:id/role`      | Update user role (Admin)  |

All protected endpoints require a valid JWT.

---

## Environment Variables

### Backend

| Variable         | Description               |
| ---------------- | ------------------------- |
| `PORT`           | Backend server port       |
| `MONGODB_URI`    | MongoDB connection string |
| `JWT_SECRET`     | Secret used to sign JWTs  |
| `JWT_EXPIRES_IN` | Token expiration duration |
| `CLIENT_URL`     | Frontend URL for CORS     |

### Frontend

| Variable       | Description          |
| -------------- | -------------------- |
| `VITE_API_URL` | Backend API base URL |

---

## Future Improvements

- Email notifications for expense status updates.
- Expense receipt uploads.
- Expense analytics and reports.
- Advanced filtering and search.
- Pagination for expense records.
- Export reports to PDF and Excel.
- Multi-level approval workflows.

---

## Author

**Ajinkya Dhatrak**

GitHub: [@ajinkya029](https://github.com/ajinkya029)

---

## License

This project is open source and available under the [MIT License](LICENSE).
