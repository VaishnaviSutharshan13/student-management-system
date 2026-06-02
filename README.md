# CourseWeb

CourseWeb is a full-stack student registration, verification, QR, and results portal.

## Stack

- Frontend: Next.js + Tailwind CSS
- Backend: NestJS
- Database: MongoDB with Mongoose
- Email: Nodemailer
- Extras: Excel import, QR generation, PDF result downloads

## Project Layout

- `apps/web` - Next.js frontend
- `apps/api` - NestJS API

## Run Locally

1. Copy `.env.example` to `.env` and fill in values.
2. Install dependencies with `npm install`.
3. Start both apps with `npm run dev`.

## Core Features

- Student registration and login
- Admin dashboard with verification controls
- QR generation and download
- Excel import for students and exam results
- Result PDF download for students
