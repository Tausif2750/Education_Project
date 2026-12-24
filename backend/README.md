# EduManage API Server

Express API for the EduManage frontend. MongoDB Atlas stores users, courses, app records, enrollments, and payment records.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `DB_URI` to your MongoDB Atlas connection string. Keep the file private.
3. Set a long random `JWT_SECRET`.
4. Run `npm install`.
5. Optionally seed the demo catalog with `npm run seed:courses`.
6. Set `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` in `.env`, then run `npm run create-user` once to create the first admin. Set `ADMIN_ROLE=Teacher` to create a teacher instead.
7. Run `npm run dev`.

## Payment review

Students must be signed in before creating a UPI payment request or submitting a UTR. Only admins can approve or reject submitted UTRs. The amount is always read from the published MongoDB course; a frontend supplied price is never trusted. Approval creates an enrollment. There is no automatic bank payment verification, so an admin must compare the submitted UTR with the actual UPI or bank transaction before approving.

## Current endpoints

- `GET /api/health`
- `POST /api/auth/register` - creates a student account
- `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/me`, `PATCH /api/auth/password`
- `GET /api/courses`, `GET /api/courses/:id` - public published catalog
- `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id` - admin only
- `GET /api/enrollments/:courseId` - confirms the signed-in student's course access
- `GET /api/data/:key`, `PUT /api/data/:key` - authenticated, user-owned app data
- `GET /api/payments` - own payments, or all payments for admins
- `POST /api/payments/requests` - creates or resumes a UPI payment request
- `POST /api/payments/:paymentId/submit-utr` - student submits the UPI transaction reference
- `POST /api/payments/:paymentId/review` - admin approves/rejects a submitted UTR; approval creates the enrollment

`/api/data/:key` stores the application's flexible dashboard, academic, profile, and learning-progress records in MongoDB, scoped to the signed-in user. Passwords are salted and hashed before they are saved. The client only receives a JWT; payment secrets stay on the server.

Checkout accepts direct UPI payments. Configure `UPI_ID` and `UPI_PAYEE_NAME` in `.env`; the server returns a `upi://pay` link with the course amount and payment reference. Students submit their UTR after paying. The admin reviews the UTR, and only approval creates an enrollment. `/api/enrollments/:courseId` reports that enrollment to the signed-in student, and the learning page checks it before showing lessons.
