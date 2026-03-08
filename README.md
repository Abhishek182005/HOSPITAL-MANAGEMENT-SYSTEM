# 🏥 Hospital Management System

A full-stack Hospital Management System built with **Next.js**, **Chakra UI**, **Express.js**, and **MongoDB**. It covers all core hospital operations — from patient registration and doctor management to billing, pharmacy, laboratory, and analytics — through a modern, role-based web application.

---

## ✨ Features

### 1. 🔐 Authentication & Security

- JWT-based authentication with secure cookie storage
- Role-based access control: **Admin**, **Doctor**, **Staff**, **Patient**
- Password hashing with bcrypt (12 salt rounds)
- Rate limiting on auth routes to prevent brute force
- Security headers via Helmet.js
- Token-based session management with auto-logout on expiry

### 2. 👥 Patient Management

- Register patients with full demographic info (name, DOB, gender, blood group)
- Auto-generated patient IDs (e.g., `P00001`)
- Track allergies, medical history, insurance details
- Admit and discharge patients with ward/bed assignment
- Patient detail view with tabs: Overview, Appointments, Medical Records, Billing
- Virtual `age` field computed from date of birth

### 3. 👨‍⚕️ Doctor Management

- Register doctors with specialization, department, and qualifications
- Manage weekly schedules (working days + time slots)
- Track consultation fees, availability status
- Assign patients and view appointment history
- Department-based filtering

### 4. 📅 Appointment Management

- Book appointments with patient-doctor-date-time selection
- Appointment types: Consultation, Follow-up, Emergency, Routine, Surgery, Diagnostic
- Status workflow: Scheduled → Confirmed → In Progress → Completed / Cancelled / No Show
- Cancel appointments with confirmation dialog
- Filter by status; search by patient or doctor name
- Today's appointments view on dashboard

### 5. 💰 Billing & Payment

- Create itemized bills with multiple line items (Consultation, Medicine, Lab, Surgery, Room Charges)
- Auto-calculated subtotal, tax, discount, and total
- Track payment status: Pending, Partial, Paid, Overdue
- Record partial and full payments
- Revenue tracking and billing analytics

### 6. 💊 Pharmacy Management

- Medicine inventory with quantity, pricing, and expiry tracking
- Low stock visual warnings (below reorder level)
- Categories: Tablet, Capsule, Syrup, Injection, Ointment, Other
- Add/edit medicines via modal without leaving the page
- Stock alerts for expiring and understocked medicines

### 7. 🧪 Laboratory Management

- Order lab tests (CBC, Biochemistry, Microbiology, Radiology, etc.)
- Urgency levels: Routine, Urgent, STAT/Critical
- Track test lifecycle: Ordered → Sample Collected → Processing → Completed
- Assign technicians and log sample collection times
- Upload and store test results with findings

### 8. 👔 Staff Management

- Manage non-doctor hospital staff (Nurses, Receptionists, Technicians, Pharmacists, etc.)
- Assign shifts: Morning, Afternoon, Night, Rotating
- Track salary info (basic + allowances + deductions)
- Department assignments and leave balance tracking
- Attendance recording

### 9. 🛏️ Ward & Bed Management

- Create and manage hospital wards (General, ICU, Pediatric, Maternity, Emergency, Surgical)
- Each ward has a configurable number of beds with types and statuses
- Real-time occupancy rate with color-coded progress bars
- Admit patients to specific beds; release on discharge
- Overview stats: Total Beds, Occupied, Available, Occupancy Rate %

### 10. 📋 Electronic Medical Records (EMR)

- Comprehensive patient visit records
- Vital signs: Temperature, Blood Pressure, Heart Rate, O2 Saturation, Weight
- Symptom tagging with add/remove functionality
- Diagnosis notes, treatment plans, and doctor notes
- Link records to lab tests and prescriptions
- Patient history view from patient detail page

### 11. 📊 Reports & Analytics

- Dashboard with 8 key performance indicators
- Revenue trend area chart (monthly)
- Appointment status distribution pie chart
- Patient registration trend bar chart
- Department-wise appointment breakdown (horizontal bar)
- Configurable date range: 7 days, 30 days, 90 days, 1 year
- Recent high-value bills table

### 12. 🔔 Notification System

- In-app notifications for all roles
- Notification types: Appointment, Lab, Billing, Medicine, System, General
- Priority levels: Low, Medium, High, Critical
- Mark individual or all notifications as read
- Delete notifications
- Unread count badge in the header
- Filter: All / Unread only

### 13. 🖥️ Admin Dashboard

- Real-time hospital overview with live stats
- Quick action widgets for common tasks
- Today's appointment list with doctor/patient details
- Bed occupancy summary by ward type
- Charts for appointment status and bed utilization

---

## 🛠️ Tech Stack

| Layer            | Technology                  |
| ---------------- | --------------------------- |
| Frontend         | Next.js 14 (App Router)     |
| UI Library       | Chakra UI v2                |
| State Management | Zustand with persist        |
| Forms            | React Hook Form             |
| HTTP Client      | Axios                       |
| Charts           | Recharts                    |
| Date Utilities   | date-fns                    |
| Backend          | Express.js + Node.js        |
| Database         | MongoDB (Mongoose ODM)      |
| Authentication   | JWT + bcryptjs              |
| Validation       | express-validator           |
| Security         | Helmet, CORS, Rate Limiting |

---

## 📁 Project Structure

```
HOSPITAL-MANAGEMENT/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                    # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── patientController.js
│   │   │   ├── doctorController.js
│   │   │   ├── appointmentController.js
│   │   │   ├── billingController.js
│   │   │   ├── pharmacyController.js
│   │   │   ├── labController.js
│   │   │   ├── staffController.js
│   │   │   ├── wardController.js
│   │   │   ├── emrController.js
│   │   │   ├── reportController.js
│   │   │   └── notificationController.js
│   │   ├── middleware/
│   │   │   ├── auth.js                  # JWT protect + authorize
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Patient.js
│   │   │   ├── Doctor.js
│   │   │   ├── Appointment.js
│   │   │   ├── Bill.js
│   │   │   ├── Medicine.js
│   │   │   ├── LabTest.js
│   │   │   ├── Staff.js
│   │   │   ├── Ward.js
│   │   │   ├── EMR.js
│   │   │   └── Notification.js
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── patients.js
│   │       ├── doctors.js
│   │       ├── appointments.js
│   │       ├── billing.js
│   │       ├── pharmacy.js
│   │       ├── lab.js
│   │       ├── staff.js
│   │       ├── wards.js
│   │       ├── emr.js
│   │       ├── reports.js
│   │       └── notifications.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── (auth)/
    │   │   │   ├── login/page.jsx
    │   │   │   └── register/page.jsx
    │   │   ├── dashboard/page.jsx
    │   │   ├── patients/
    │   │   │   ├── page.jsx
    │   │   │   ├── new/page.jsx
    │   │   │   └── [id]/page.jsx
    │   │   ├── doctors/
    │   │   │   ├── page.jsx
    │   │   │   ├── new/page.jsx
    │   │   │   └── [id]/page.jsx
    │   │   ├── appointments/
    │   │   │   ├── page.jsx
    │   │   │   └── new/page.jsx
    │   │   ├── billing/
    │   │   │   ├── page.jsx
    │   │   │   └── new/page.jsx
    │   │   ├── pharmacy/page.jsx
    │   │   ├── laboratory/page.jsx
    │   │   ├── staff/page.jsx
    │   │   ├── wards/page.jsx
    │   │   ├── emr/page.jsx
    │   │   ├── reports/page.jsx
    │   │   ├── notifications/page.jsx
    │   │   ├── layout.jsx
    │   │   ├── page.jsx
    │   │   └── providers.jsx
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Sidebar.jsx
    │   │   │   ├── Header.jsx
    │   │   │   └── DashboardLayout.jsx
    │   │   └── common/
    │   │       ├── StatsCard.jsx
    │   │       ├── DataTable.jsx
    │   │       ├── PageHeader.jsx
    │   │       └── LoadingSpinner.jsx
    │   ├── lib/
    │   │   ├── api.js                   # Axios instance
    │   │   └── auth.js                  # Auth helpers
    │   ├── store/
    │   │   └── authStore.js             # Zustand store
    │   └── hooks/
    │       └── useAuth.js
    ├── next.config.js
    ├── package.json
    └── .env.local.example
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **npm** or **yarn**

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/hospital-management.git
cd hospital-management
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/hospital-management
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

Start the backend server:

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

The backend API will be available at `http://localhost:5000`.

---

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env.local` file based on `.env.local.example`:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## 🔑 Default Demo Credentials

When you first register a user, choose the **Admin** role to access all features. The login page shows demo credential hints.

| Role        | Access                                    |
| ----------- | ----------------------------------------- |
| **Admin**   | Full access to all 13 modules             |
| **Doctor**  | Patients, Appointments, EMR, Lab          |
| **Staff**   | Patients, Appointments, Billing, Pharmacy |
| **Patient** | Own appointments and records only         |

---

## 🔌 API Reference

All endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint               | Access    | Description              |
| ------ | ---------------------- | --------- | ------------------------ |
| POST   | `/auth/register`       | Public    | Register a new user      |
| POST   | `/auth/login`          | Public    | Login and receive JWT    |
| GET    | `/auth/me`             | Protected | Get current user profile |
| PUT    | `/auth/updateprofile`  | Protected | Update profile           |
| PUT    | `/auth/updatepassword` | Protected | Change password          |

### Patients

| Method | Endpoint                  | Description                               |
| ------ | ------------------------- | ----------------------------------------- |
| GET    | `/patients`               | List all patients (paginated, searchable) |
| POST   | `/patients`               | Create a new patient                      |
| GET    | `/patients/:id`           | Get patient details                       |
| PUT    | `/patients/:id`           | Update patient info                       |
| DELETE | `/patients/:id`           | Remove patient                            |
| PATCH  | `/patients/:id/admit`     | Admit patient to ward                     |
| PATCH  | `/patients/:id/discharge` | Discharge patient                         |

### Doctors

| Method | Endpoint               | Description                         |
| ------ | ---------------------- | ----------------------------------- |
| GET    | `/doctors`             | List doctors (filter by department) |
| POST   | `/doctors`             | Register a doctor                   |
| GET    | `/doctors/:id`         | Doctor profile                      |
| PUT    | `/doctors/:id`         | Update doctor info                  |
| DELETE | `/doctors/:id`         | Remove doctor                       |
| GET    | `/doctors/departments` | List all departments                |

### Appointments

| Method | Endpoint                   | Description                                         |
| ------ | -------------------------- | --------------------------------------------------- |
| GET    | `/appointments`            | List appointments (filter by status/doctor/patient) |
| POST   | `/appointments`            | Book appointment                                    |
| GET    | `/appointments/:id`        | Appointment details                                 |
| PUT    | `/appointments/:id`        | Update appointment                                  |
| PATCH  | `/appointments/:id/cancel` | Cancel appointment                                  |
| PATCH  | `/appointments/:id/status` | Update status                                       |
| GET    | `/appointments/today`      | Today's appointments                                |

### Billing

| Method | Endpoint               | Description        |
| ------ | ---------------------- | ------------------ |
| GET    | `/billing`             | List bills         |
| POST   | `/billing`             | Create bill        |
| GET    | `/billing/:id`         | Bill details       |
| PATCH  | `/billing/:id/payment` | Record payment     |
| GET    | `/billing/stats`       | Revenue statistics |

### Pharmacy

| Method | Endpoint              | Description                             |
| ------ | --------------------- | --------------------------------------- |
| GET    | `/pharmacy`           | List medicines (searchable, filterable) |
| POST   | `/pharmacy`           | Add medicine                            |
| PUT    | `/pharmacy/:id`       | Update medicine                         |
| DELETE | `/pharmacy/:id`       | Remove medicine                         |
| PATCH  | `/pharmacy/:id/stock` | Update stock quantity                   |
| GET    | `/pharmacy/alerts`    | Low stock and expiry alerts             |

### Laboratory

| Method | Endpoint              | Description         |
| ------ | --------------------- | ------------------- |
| GET    | `/lab`                | List lab tests      |
| POST   | `/lab`                | Order lab test      |
| GET    | `/lab/:id`            | Test details        |
| PATCH  | `/lab/:id/status`     | Update test status  |
| PATCH  | `/lab/:id/result`     | Upload test results |
| PATCH  | `/lab/:id/technician` | Assign technician   |

### Staff

| Method | Endpoint                | Description      |
| ------ | ----------------------- | ---------------- |
| GET    | `/staff`                | List staff       |
| POST   | `/staff`                | Add staff member |
| PUT    | `/staff/:id`            | Update staff     |
| DELETE | `/staff/:id`            | Remove staff     |
| POST   | `/staff/:id/attendance` | Mark attendance  |

### Wards

| Method | Endpoint                             | Description                |
| ------ | ------------------------------------ | -------------------------- |
| GET    | `/wards`                             | List wards with bed status |
| POST   | `/wards`                             | Create ward                |
| PUT    | `/wards/:id`                         | Update ward                |
| POST   | `/wards/:id/beds/allocate`           | Assign bed to patient      |
| PATCH  | `/wards/:id/beds/:bedNumber/release` | Release bed                |

### EMR

| Method | Endpoint                  | Description                |
| ------ | ------------------------- | -------------------------- |
| GET    | `/emr`                    | List all EMR records       |
| POST   | `/emr`                    | Create new record          |
| GET    | `/emr/:id`                | Record details             |
| PUT    | `/emr/:id`                | Update record              |
| GET    | `/emr/patient/:patientId` | Patient's complete history |

### Reports

| Method | Endpoint                | Description                |
| ------ | ----------------------- | -------------------------- |
| GET    | `/reports/dashboard`    | Aggregated dashboard stats |
| GET    | `/reports/appointments` | Appointment analytics      |
| GET    | `/reports/revenue`      | Revenue report             |
| GET    | `/reports/patients`     | Patient demographics       |

### Notifications

| Method | Endpoint                  | Description          |
| ------ | ------------------------- | -------------------- |
| GET    | `/notifications`          | User's notifications |
| PATCH  | `/notifications/:id/read` | Mark as read         |
| PATCH  | `/notifications/read-all` | Mark all as read     |
| DELETE | `/notifications/:id`      | Delete notification  |

---

## 🔒 Security Features

- **Helmet.js** sets secure HTTP headers
- **CORS** configured to allow only the frontend origin
- **express-rate-limit** prevents brute-force on auth routes (100 req/15 min)
- **bcryptjs** with 12 rounds for password hashing
- **express-validator** validates and sanitizes all input
- **JWT** tokens with configurable expiry (default 30 days)
- **Role-based middleware** (`protect` + `authorize`) on all protected routes
- All user input validated at API boundaries

---

## 🧩 Environment Variables

### Backend (`backend/.env`)

| Variable     | Description               | Default                 |
| ------------ | ------------------------- | ----------------------- |
| `PORT`       | Server port               | `5000`                  |
| `MONGO_URI`  | MongoDB connection string | Required                |
| `JWT_SECRET` | Secret for signing tokens | Required                |
| `JWT_EXPIRE` | Token expiry duration     | `30d`                   |
| `CLIENT_URL` | Frontend origin for CORS  | `http://localhost:3000` |
| `SMTP_HOST`  | Email server host         | Optional                |
| `SMTP_PORT`  | Email server port         | `587`                   |
| `SMTP_USER`  | Email username            | Optional                |
| `SMTP_PASS`  | Email password            | Optional                |

### Frontend (`frontend/.env.local`)

| Variable              | Description          | Default                     |
| --------------------- | -------------------- | --------------------------- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

Please follow the existing code style and include meaningful commit messages.

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 📸 Module Overview

| Module        | Route            | Description                      |
| ------------- | ---------------- | -------------------------------- |
| Dashboard     | `/dashboard`     | KPIs, charts, today's schedule   |
| Patients      | `/patients`      | Registration, admission, history |
| Doctors       | `/doctors`       | Profiles, schedules, departments |
| Appointments  | `/appointments`  | Booking, status tracking         |
| Billing       | `/billing`       | Invoicing, payment recording     |
| Pharmacy      | `/pharmacy`      | Inventory, stock alerts          |
| Laboratory    | `/laboratory`    | Test orders, results             |
| Staff         | `/staff`         | HR, shifts, attendance           |
| Wards         | `/wards`         | Bed management, occupancy        |
| EMR           | `/emr`           | Clinical records, vitals         |
| Reports       | `/reports`       | Charts, analytics, export        |
| Notifications | `/notifications` | Alerts, read/unread              |
