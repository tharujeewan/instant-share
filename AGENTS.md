# AGENTS.md

## Project

PhotoShare is a production-ready photo-sharing application.

Users can:

- Create a gallery
- Upload photos
- Share a gallery code
- Search using the code
- View photos
- Download photos

---

## Tech Stack

Frontend:
- React
- Vite
- Tailwind CSS
- Axios

Backend:
- Node.js
- Express
- Prisma
- PostgreSQL
- Cloudinary

Deployment:
- Docker
- Nginx
- AWS EC2

---

## Architecture

Routes
↓

Controllers
↓

Services
↓

Prisma

---

## Coding Rules

- Use ES Modules
- Use async/await
- Do not use callbacks
- Use Prisma only
- Do not write raw SQL
- Controllers should not contain business logic
- Services contain business logic
- Return consistent JSON responses

---

## Naming Convention

gallery.controller.js
gallery.service.js
gallery.routes.js

---

## Frontend Rules

- Functional components only
- Use React Hooks
- API calls belong in services/
- Pages should not contain reusable UI

---

## Backend Rules

- Validate all input
- Handle errors with middleware
- Never expose secrets
- Store images in Cloudinary

---

## Goal

Always generate production-ready code.