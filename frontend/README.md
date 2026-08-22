# CarePredict Frontend — Clinical Risk Monitoring & Triage Dashboard

Modern, responsive React + TypeScript frontend interface for the **CarePredict ML-Based Patient Risk Monitoring & Triage API**.

---

## Tech Stack

* **Framework**: React 18 + TypeScript + Vite
* **Styling**: Tailwind CSS
* **Routing**: React Router v6
* **HTTP Client**: Axios with JWT Interceptors
* **Data Visualization**: Recharts (Pie/Donut & Line/Area trends)
* **Icons**: Lucide React

---

## Features

* **JWT OAuth2 Authentication**: Login page with seed demo account quick-fill buttons, password visibility toggle, protected routes, and session restore.
* **Hospital Operations Dashboard**: Summary metric cards, population risk distribution donut chart, high-risk patient attention queue.
* **Patient Management Directory**: Search by code/name, pagination, register patient modal, edit patient modal, and delete confirmation dialog.
* **Detailed Patient Profiles**: Latest ML risk banner, current physiological vitals grid, and longitudinal risk history timeline.
* **Interactive ML Triage Assessment**: Form for vital sign parameters and symptoms, real-time ML risk prediction card generation, and clinical decision-support disclaimers.
* **Risk Monitoring**: Dedicated emergency department triage queue prioritizing high-risk patients.
* **Population Analytics**: Aggregated population health metrics and Machine Learning classification benchmarks (Random Forest 96.67% Acc, 99.00% High Risk Recall).
* **Role-Based Authorization UI**: Navigation visibility tailored for `ADMIN`, `DOCTOR`, and `STAFF` roles.

---

## Setup & Running Locally

### 1. Installation
```bash
cd frontend
npm install
```

### 2. Environment Configuration
Create a `.env` file in `frontend/`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 3. Launch Development Server
```bash
npm run dev
```
The frontend will launch at: `http://localhost:3000`

### 4. Build Production Bundle
```bash
npm run build
```

---

## Seed Test Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@carepredict.org` | `Admin123!` |
| **DOCTOR** | `dr.house@carepredict.org` | `Doctor123!` |
| **STAFF** | `nurse.joy@carepredict.org` | `Staff123!` |
