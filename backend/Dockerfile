# Backend Production Dockerfile
FROM node:20-alpine AS base

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --omit=dev

# Copy prisma schema and generate client
COPY prisma ./prisma
COPY prisma.config.ts* ./
RUN npx prisma generate

# Copy backend source code
COPY src ./src

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

# Start server
CMD ["node", "src/server.js"]
