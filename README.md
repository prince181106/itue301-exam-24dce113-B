# MediSlot Clinic Appointment Booking System (ITUE301)

Full-stack clinic appointment booking platform built with React + Vite, Node.js + Express.js, and MongoDB + Mongoose.

## Environment Setup

- Root backend template: `.env.example` (`PORT`, `MONGO_URI`, `JWT_SECRET`)
- Frontend template: `frontend/.env.example` (`VITE_API_URL=http://localhost:5000/api/v1`)

## Task 2: Lazy Loading Performance Evidence

Measured using `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Bundle | Separate `DoctorPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (static import) | `dist/assets/index-DQ3Yf7p7.js` — `271.58 kB` (`gzip: 85.35 kB`) | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `dist/assets/index-K4Qt6omd.js` — `271.64 kB` (`gzip: 85.78 kB`) | `dist/assets/DoctorPanel-CNvFNMqY.js` — `1.85 kB` (`gzip: 0.68 kB`) |

> Note: With `React.lazy`, `DoctorPanel` (`1.85 kB`) is split into its own chunk and is only downloaded by the browser when a doctor navigates to `/doctor`.

## Task 3: Richardson Maturity Model

Our MediSlot REST API reaches **Level 2 (HTTP Verbs and Status Codes)** of the Richardson Maturity Model.
It exposes resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) with semantically appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

## Task 4: MongoDB + Mongoose Schema Design, Validation & Error Mapping

- **Schemas (`{ timestamps: true }` on all three):**
  - `User`: `name`, `email` (unique, lowercase), `password` (`select: false`), `phone` (10-digit regex), `role` (`patient | doctor | admin`).
  - `Doctor`: `name`, `specialization`, `consultationFee` (`min: 100`, `max: 5000`), `isAvailable` (Boolean).
  - `Appointment`: `appointmentNo` (unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (`Date`, stored at midnight UTC), `timeSlot` (8 allowed slots), `visitType`, `fee`, `status`.
- **Compound Indexes on `Appointment`:**
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` (fast slot-clash lookup)
  - `{ patientId: 1, date: -1 }` (fast patient history sorted newest first)
- **Error Mapping (`errorHandler.js`):**
  - `ValidationError` → `400` (`{ "success": false, "message": "Phone must be a 10-digit number", "errors": ["Phone must be a 10-digit number"] }`)
  - Duplicate key (`11000`) → `409` (`{ "success": false, "message": "email already exists" }`)
  - Invalid ObjectId (`CastError`) → `400` (`{ "success": false, "message": "Invalid _id: bad-object-id" }`)


