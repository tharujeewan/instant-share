# PhotoShare SaaS – Developer README

## Overview

PhotoShare is a production-ready, full-stack photo-sharing platform.

**Users can:**
- Create a photo gallery and receive a unique 6-character code
- Upload up to 50 high-resolution photos per batch
- Share the code with others for instant gallery access
- View photos in a full-screen lightbox viewer
- Download individual photos or the complete gallery as a ZIP archive

No authentication required for v1.

---

## Tech Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Frontend | React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios |
| Backend  | Node.js 20, Express 4, Prisma ORM, PostgreSQL  |
| Storage  | Cloudinary                                    |
| DevOps   | Docker, Docker Compose, Nginx, GitHub Actions, Terraform, AWS EC2 |

---

## Project Structure

```
photo-share/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.js
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── gallery.controller.js
│   │   │   └── photo.controller.js
│   │   ├── middleware/
│   │   │   ├── error.middleware.js
│   │   │   └── upload.middleware.js
│   │   ├── routes/
│   │   │   ├── gallery.routes.js
│   │   │   └── photo.routes.js
│   │   ├── services/
│   │   │   ├── gallery.service.js
│   │   │   └── photo.service.js
│   │   ├── utils/
│   │   │   ├── apiResponse.js
│   │   │   └── generateCode.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   ├── Dockerfile
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CreateGalleryModal.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PhotoCard.jsx
│   │   │   ├── PhotoLightbox.jsx
│   │   │   └── UploadModal.jsx
│   │   ├── pages/
│   │   │   ├── GalleryPage.jsx
│   │   │   └── HomePage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
│
├── terraform/
│   ├── main.tf
│   └── terraform.tfvars
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml
│
├── docker-compose.yml
└── .env.example
```

---

## API Reference

| Method | Endpoint                         | Description                          |
|--------|----------------------------------|--------------------------------------|
| POST   | `/api/gallery`                   | Create gallery and get unique code   |
| POST   | `/api/gallery/:code/upload`      | Upload photos to gallery             |
| GET    | `/api/gallery/:code`             | Get gallery metadata and photos      |
| GET    | `/api/photo/:id/download`        | Download single photo                |
| GET    | `/api/gallery/:code/download`    | Download complete gallery as ZIP     |
| GET    | `/api/health`                    | Health check                         |

**Request body for `POST /api/gallery`:**
```json
{ "title": "Summer Trip 2024" }
```

**Response format:**
```json
{ "success": true, "message": "...", "data": {} }
```

---

## Local Development Setup

### Prerequisites

- Node.js 20+
- PostgreSQL (local or Docker)
- Cloudinary account

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd photo-share
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env    # Fill in DATABASE_URL and Cloudinary credentials
npm install
npx prisma db push      # Apply schema to PostgreSQL
npm run dev             # Starts on http://localhost:5000
```

### 3. Configure Frontend

```bash
cd ../client
npm install
npm run dev             # Starts on http://localhost:3000
```

> The Vite dev server proxies `/api` requests to `http://localhost:5000`.

---

## Docker Compose (Full Stack)

Starts PostgreSQL, Express backend, and Nginx frontend in one command:

```bash
# From the photo-share/ directory
cp .env.example .env    # Fill in Cloudinary credentials
docker compose up -d
```

App available at **http://localhost**.

---

## Production Deployment (AWS EC2)

### 1. Infrastructure Provisioning (Terraform)

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

Note the `ec2_public_ip` output.

### 2. GitHub Actions CI/CD

Add the following GitHub repository secrets:

| Secret             | Value                              |
|--------------------|------------------------------------|
| `EC2_HOST`         | EC2 public IP from Terraform       |
| `EC2_USER`         | `ubuntu`                           |
| `EC2_SSH_KEY`      | Private SSH key (PEM file content) |

Push to `main` branch to trigger the full CI/CD pipeline:
1. Lint backend
2. Build and test frontend
3. Build and push Docker images to GHCR
4. SSH deploy to EC2

---

## Environment Variables

| Variable                  | Description                       |
|---------------------------|-----------------------------------|
| `PORT`                    | Backend port (default: 5000)      |
| `DATABASE_URL`            | PostgreSQL connection string      |
| `CLOUDINARY_CLOUD_NAME`   | Cloudinary cloud name             |
| `CLOUDINARY_API_KEY`      | Cloudinary API key                |
| `CLOUDINARY_API_SECRET`   | Cloudinary API secret             |
