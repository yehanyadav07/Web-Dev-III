# HirePulse — Job Portal & Recruitment Management System (MERN Stack)

A full-stack **Job Portal & Recruitment Management System** built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) for the Full Stack Web Development Capstone Project.

## Features

### Core Features
- **Role-Based Authentication & Authorization (JWT + bcrypt):** Separate workflows for **Job Seekers** and **Recruiters**, protected routes, and persistent sessions.
- **Recruiter Job Management (Full CRUD):** Recruiters can post new job openings, edit details, toggle `Open` / `Closed` status, and delete listings.
- **Job Search & Multi-Filter Discovery:** Search by keyword (title, company, skills, description) and location, plus filter by Job Type, Work Mode (`Remote`, `Hybrid`, `On-site`), Experience Level, and Minimum Salary.
- **Job Application & Resume Upload:** Job seekers can apply to open positions by uploading a PDF/DOC/DOCX resume (via `Multer`) and an optional cover letter, or reuse their saved profile resume.
- **Application Status Tracking:** Seekers track real-time application statuses (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Rejected`, `Hired`).
- **Recruiter Applicant Pipeline:** Recruiters view all applicants per job, download/view uploaded resumes, and update candidate statuses.

### Additional Meaningful Features (Beyond Baseline)
1. **Automated Skill-Match Scoring:** Computes a real-time percentage match between a candidate's profile skills and a job's required skills, displayed on job cards, job detail pages, and sorted in the recruiter's applicant list.
2. **Saved Jobs / Bookmarks:** Job seekers can bookmark openings and manage them from their dashboard.
3. **Interview Scheduling & Recruiter Notes:** Recruiters can attach interview dates/times and feedback notes that appear directly in the candidate's application tracker.
4. **Analytics Dashboards:** Both seekers and recruiters get live summary metrics (total views, total applications, active openings, shortlisted/interview counts).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (Vite), React Router DOM, Axios, Lucide Icons, Custom Responsive CSS |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `express-validator` |
| **Database** | MongoDB with Mongoose ODM |

---

## Database Schema Overview

1. **User (`models/User.js`):**
   - `name`, `email` (unique), `password` (bcrypt-hashed), `role` (`seeker` | `recruiter`)
   - Seeker fields: `headline`, `bio`, `skills[]`, `experienceYears`, `location`, `portfolioUrl`, `defaultResumeUrl`, `savedJobs[]`
   - Recruiter fields: `companyName`, `companyWebsite`, `companyDescription`
2. **Job (`models/Job.js`):**
   - `title`, `company`, `location`, `jobType`, `workMode`, `experienceLevel`, `salaryMin`, `salaryMax`, `description`, `requirements[]`, `skills[]`, `status` (`open` | `closed`), `recruiter` (ref `User`), `applicantsCount`, `viewsCount`
3. **Application (`models/Application.js`):**
   - `job` (ref `Job`), `applicant` (ref `User`), `recruiter` (ref `User`), `resumeUrl`, `resumeOriginalName`, `coverLetter`, `status`, `recruiterNote`, `interviewDate`, `matchScore`
   - Compound unique index on `(job, applicant)` prevents duplicate applications.

---

## REST API Endpoints

### Auth & Profile (`/api/auth`)
- `POST /api/auth/register` — Register as Seeker or Recruiter
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current logged-in user *(Protected)*
- `PUT /api/auth/profile` — Update profile & upload default resume *(Protected)*

### Jobs (`/api/jobs`)
- `GET /api/jobs` — Search & filter open jobs *(Public)*
- `GET /api/jobs/:id` — Get job details & increment view count *(Public)*
- `GET /api/jobs/my-jobs` — List jobs posted by logged-in recruiter *(Recruiter)*
- `GET /api/jobs/saved` — List bookmarked jobs *(Seeker)*
- `POST /api/jobs` — Create a new job *(Recruiter)*
- `PUT /api/jobs/:id` — Update a job *(Recruiter owner)*
- `DELETE /api/jobs/:id` — Delete a job and its applications *(Recruiter owner)*
- `POST /api/jobs/:id/save` — Toggle job bookmark *(Seeker)*

### Applications (`/api/applications`)
- `POST /api/applications/:jobId` — Apply with resume upload *(Seeker)*
- `GET /api/applications/my` — Get seeker's applications *(Seeker)*
- `GET /api/applications/stats` — Get role-specific dashboard stats *(Protected)*
- `GET /api/applications/job/:jobId` — List applicants for a job *(Recruiter owner)*
- `PATCH /api/applications/:id/status` — Update status, note, or interview date *(Recruiter owner)*

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (local `mongod` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 2. Backend Setup
```bash
cd server
npm install
```
Create `server/.env` (or edit the existing one):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job_portal_mern
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:5173
```
Seed sample data (optional, creates 5 jobs + demo accounts):
```bash
npm run seed
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Demo Credentials (after running `npm run seed`)
- **Job Seeker:** `seeker@hirepulse.dev` / `password123`
- **Recruiter:** `recruiter@hirepulse.dev` / `password123`

---

## Deployment Guide
1. **Database:** Create a free MongoDB Atlas cluster and copy the connection string into `MONGODB_URI`.
2. **Backend (Render / Railway):** Deploy the `server/` directory, set environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`), and use `npm start` as the start command.
3. **Frontend (Vercel / Netlify):** Deploy the `client/` directory, set `VITE_API_URL` and `VITE_UPLOADS_URL` to your deployed backend URL, and build with `npm run build`.
