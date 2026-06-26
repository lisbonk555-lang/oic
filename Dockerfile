# Dockerfile for Oskayi Instant Capital Platform (Express + Vite Fullstack Engine)
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package metadata first
COPY package.json package-lock.json* ./

# Install dependencies including build dependencies
RUN npm ci

# Copy other source materials
COPY . .

# Run the production build step compiled with esbuild
RUN npm run build

# --- RUNTIME CONTAINER ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy necessary production files from builder
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Start server utilizing Node.js type-stripping / esbuild output
CMD ["node", "dist/server.cjs"]
