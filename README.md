# 🧾 PaymentOrderManager

- 🌐 **Live Web App:** <a href="https://payment-order-manager-app.vercel.app" target="_blank" rel="noopener noreferrer">Open Web App</a>
- ⚙️ **Live Backend API:** <a href="https://payment-order-manager-api.vercel.app/health" target="_blank" rel="noopener noreferrer">Open Backend API</a>

A full-stack **Payment Order, Approval Workflow, Wallet Ledger, and Financial Reporting** web application built with **React**, **Node.js**, **Express.js**, **MongoDB**, and **Socket.io**—designed to digitize manual paper-based payment orders with real-time updates, role-based access control, Arabic RTL printable receipts, and auditable financial tracking.

![Payment Orders Dashboard](./docs/screenshots/dashboard.png)

---

## 🔑 Demo Credentials (All 3 Roles)

The login screen includes one-click demo buttons, and the backend automatically seeds these three role accounts (plus sample starter orders & wallet history if the database is empty) unless `ENABLE_DEMO_SEED=false` is set:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** (`admin`) | `admin@demo.com` | `Demo@1234` | Create, edit, delete unpurchased orders, mark purchased, manage/reset wallet, register users |
| **Approver** (`superUser`) | `approver@demo.com` | `Demo@1234` | Approve or revert approval status on payment orders |
| **Viewer** (`user`) | `viewer@demo.com` | `Demo@1234` | Read-only view of orders, search & financial reports |

> *Tip:* Set `ENABLE_DEMO_SEED=false` in `backend/.env` when running in private production.

---

## 🌟 Why This Project Stands Out

Most CRUD demos stop at basic forms. **PaymentOrderManager** models real operational finance controls and production full-stack engineering patterns:

1. **Real-Time Multi-User Approval Workflow (`Socket.io`)**
   - When an order is created (`newReceipt`) or approved/reverted (`approvalUpdated`), `Socket.io` pushes the full updated order + line items to every connected client with zero page refresh and updates the browser tab title (`🔔 تم اصدار امر صرف!` / `🔔 الموافقه علي امر صرف!`) so approvers and finance staff never miss an action.
2. **Role-Based Access Control (RBAC) & Separation of Duties (`JWT` + `bcryptjs`)**
   - Protected routes enforce both JWT verification (`verifyToken`) and explicit role checks (`allowed(role)`) across three roles (`user`, `admin`, `superUser`):
     - **`superUser`**: Approves or reverts approval status (`PATCH /api/receipt/:id/approval`).
     - **`admin`**: Edits/deletes unpurchased orders, executes purchases, tops up or resets the wallet, registers users, and updates passwords.
     - **`user` (Viewer)**: Views orders, searches receipts, and prints reports without mutating financial state.
   - Purchased orders are protected from deletion (`403 Cannot delete purchased receipt`) to preserve financial integrity.
3. **Atomic Sequential Numbering & Wallet Audit Trail**
   - Uses a dedicated `Counter` collection (`findOneAndUpdate` with `$inc` + `upsert`) to guarantee unique, monotonic receipt numbers (`receiptNumber`).
   - Toggling a purchase executes coordinated `Wallet`, `History`, and `Receipt` updates via `Promise.all`, while every financial event (`purchase`, `addMoney`, `reset`) is recorded in `History` for full balance reconciliation.
4. **Indexed Arabic Full-Text Search & RTL Printable Documents**
   - Configured MongoDB indexes on `itemSchema` (`receiptId`), `receiptSchema` (`date`, `createdAt`, `receiptNumber`), and an Arabic text index (`default_language: "arabic"`) for responsive search across Arabic titles and descriptions.
   - Generates clean **Arabic RTL printable payment orders** (with itemized quantity/price tables, totals in EGP, and signature blocks) plus **range-based Receipt Reports** and **Wallet Transaction Reports**.

---

## 📸 Screenshots

### Live Payment Orders Dashboard & Wallet Control
![Payment Orders Dashboard](./docs/screenshots/dashboard.png)

### Range-Based Financial & Item Breakdown Report
![Receipt Financial Report](./docs/screenshots/report.png)

### Wallet Ledger & Transaction History Report
![Wallet Report](./docs/screenshots/wallet-report.png)

---

## 🏗 Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, React Router 7, TailwindCSS, DaisyUI, Axios, Lucide Icons, React Hot Toast, Socket.io Client |
| **Backend** | Node.js (ESM), Express 5, Mongoose, Socket.io, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `validator`, `dotenv` |
| **Database** | MongoDB (`Receipt`, `Item`, `Wallet`, `History`, `Counter`, `User`, `File`, `Category`) |

### Database Schema Overview
- **`User`**: `firstName`, `lastName`, `email`, `password` (bcrypt-hashed), `role` (`user` | `admin` | `superUser`)
- **`Receipt`**: `receiptNumber` (unique), `name`, `description`, `amount`, `purchased`, `approvalStatus` (`pending` | `approved` | `rejected`), `date`
- **`Item`**: `receiptId` (indexed ref to `Receipt`), `count`, `description`, `price`
- **`Wallet`**: `totalBalance`
- **`History`**: `receiptId`, `amount`, `type` (`purchase` | `addMoney` | `reset`), `date`
- **`Counter`**: Atomic sequence counter for receipt numbering

---

## 🔐 Key API Endpoints

### Users (`/api/users`)
- `POST /api/users/login` — Authenticate and receive JWT + role
- `POST /api/users/register` — Create user account
- `POST /api/users/change-password` — Update user password *(JWT + `admin`)*
- `GET /api/users/` — List users (passwords excluded)

### Receipts & Wallet (`/api/receipt`)
- `GET /api/receipt/` — Fetch all orders with line items
- `POST /api/receipt/` — Create order with items & broadcast via Socket.io
- `GET /api/receipt/search?query=...` — Search by order name or number
- `GET /api/receipt/report?receipeNumber=...&endNumber=...` — Range report with items & grand total
- `GET /api/receipt/history` — Wallet transaction audit log
- `PUT /api/receipt/:id` / `DELETE /api/receipt/:id` — Edit or delete unpurchased order *(JWT + `admin`)*
- `PATCH /api/receipt/:id/approval` — Toggle approval & emit real-time update *(JWT + `superUser`)*
- `PATCH /api/receipt/:id/purchase` — Deduct/refund wallet & log history *(JWT + `admin`)*
- `GET /api/receipt/wallet` / `POST /api/receipt/wallet` / `POST /api/receipt/wallet/reset` — Manage wallet balance *(JWT + `admin`)*

---

## ⚙️ Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/adham7700/PaymentOrderManager.git
cd PaymentOrderManager
```

### 2. Configure & run the Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env`:
```env
url=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
JWT_SECRET=your_strong_jwt_secret
FRONTEND_URL=http://localhost:5173
PORT=5000
```
Start the backend:
```bash
npm start
# or for hot reload:
npm run dev
```

### 3. Configure & run the Frontend
```bash
cd ../frontend
npm install
npm run dev
```
*(Optional: set `VITE_API_URL=http://localhost:5000` in `frontend/.env` when pointing to a custom backend URL.)*

---

## ☁️ Free Cloud Deployment Guide

This project is pre-configured for zero-cost cloud hosting using:
- **Database:** **MongoDB Atlas** (Free M0 cluster — supports MongoDB Change Streams via `File.watch()`)
- **Backend (`Express` + `Socket.io`):** **Render** (Free Web Service — supports persistent WebSockets)
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Environment Variables: `url`, `JWT_SECRET`, `FRONTEND_URL`
- **Frontend (`React` + `Vite`):** **Cloudflare Pages** (using `public/_redirects`) or **Vercel** (using `vercel.json`)
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_URL` = your live Render backend URL
