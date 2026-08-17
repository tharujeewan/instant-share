# PhotoShare SaaS - Project Plan

## Overview

PhotoShare is a production-ready photo-sharing SaaS platform.

Users can:

- Create a photo gallery
- Get a unique share code
- Upload multiple photos
- Share the code with others
- View photos using the code
- Download individual photos
- Download complete gallery as ZIP

Version 1 does not include authentication.

---

# Tech Stack

## Frontend

- React + Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

## Backend

- Node.js
- Express.js
- ES Modules
- Prisma ORM
- PostgreSQL
- Cloudinary
- Multer
- Archiver

## DevOps

- Docker
- Docker Compose
- Nginx
- AWS EC2
- GitHub Actions
- Terraform

---

# Architecture

Backend flow:

```
Routes
  ↓
Controllers
  ↓
Services
  ↓
Prisma ORM
  ↓
PostgreSQL
```

Rules:

- Controllers only handle HTTP requests.
- Business logic belongs in services.
- Use Prisma only.
- No raw SQL.
- Use async/await.
- Use ES Modules.
- Use centralized error handling.
- Keep code modular.

---

# Project Structure

## Backend

```
server/

src/
 ├── config/
 │    ├── db.js
 │    └── cloudinary.js
 │
 ├── controllers/
 │
 ├── routes/
 │
 ├── services/
 │
 ├── middleware/
 │
 ├── utils/
 │
 ├── app.js
 └── server.js

prisma/
 └── schema.prisma
```

---

## Frontend

```
client/

src/

├── components/
├── pages/
├── services/
├── hooks/
├── utils/
├── assets/
├── App.jsx
└── main.jsx
```

---

# Database Design

## Gallery

Fields:

```
id
code
title (optional)
createdAt
```

## Photo

Fields:

```
id
galleryId
url
publicId
filename
size
createdAt
```

Relationship:

```
Gallery 1 ---- N Photos
```

---

# API Design

## Create Gallery

POST

```
/api/gallery
```

Response:

```json
{
 "success": true,
 "data": {
   "code": "ABC123"
 }
}
```

---

## Upload Photos

POST

```
/api/gallery/:code/upload
```

Requirements:

- Multiple image upload
- Upload to Cloudinary
- Save URLs in PostgreSQL

Validation:

- Only images allowed
- Maximum size: 10MB
- Maximum files: 50

---

## Get Gallery

GET

```
/api/gallery/:code
```

Returns:

- Gallery details
- Photo list

---

## Download Single Photo

GET

```
/api/photo/:id/download
```

---

## Download Gallery ZIP

GET

```
/api/gallery/:code/download
```

Creates ZIP archive.

---

# API Response Format

Success:

```json
{
 "success": true,
 "message": "",
 "data": {}
}
```

Error:

```json
{
 "success": false,
 "message": "",
 "errors": []
}
```

---

# Security Requirements

Implement:

- Helmet
- CORS configuration
- Rate limiting
- Environment variables
- File validation
- Error middleware

Never expose:

- Database credentials
- Cloudinary secrets
- API keys

---

# Development Phases

## Phase 1: Backend Setup

Tasks:

- Initialize Node project
- Configure Express
- Setup PostgreSQL
- Setup Prisma
- Create database schema
- Create Gallery API

---

## Phase 2: Image Upload

Tasks:

- Configure Cloudinary
- Configure Multer
- Upload multiple images
- Store image metadata

---

## Phase 3: Gallery Features

Tasks:

- Fetch gallery by code
- Display photos
- Download single photo
- Download ZIP

---

## Phase 4: Frontend

Tasks:

- Create landing page
- Create gallery page
- Add upload interface
- Add image preview
- Add download buttons

---

## Phase 5: Production

Tasks:

- Dockerize application
- Setup Docker Compose
- Configure Nginx
- Deploy to AWS EC2
- Add HTTPS

---

## Phase 6: DevOps

Tasks:

- GitHub Actions CI/CD
- Terraform infrastructure
- Monitoring
- Logging

---

# Future Features

- User accounts
- Gallery expiry
- Password protected galleries
- QR code sharing
- Storage limits
- Admin dashboard
- Analytics
- Payment plans

---

# AI Development Rules

When generating code:

- Follow existing folder structure.
- Do not create unnecessary files.
- Explain before adding dependencies.
- Implement one phase at a time.
- Test before moving forward.
- Write production-quality code.
- Prefer simple solutions.
- Avoid over-engineering.

After completing each phase:

1. Explain changes.
2. Show modified files.
3. Verify functionality.
4. Wait for approval.