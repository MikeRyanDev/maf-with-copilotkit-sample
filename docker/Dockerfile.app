# Dockerfile for the MS Agent Framework Hono + Vite app.
FROM node:20-slim AS builder

WORKDIR /app

# Copy package files and install
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Copy source code
COPY src/ ./src/
COPY public/ ./public/
COPY index.html tsconfig.json tsconfig.server.json vite.config.ts postcss.config.mjs ./

# Build
RUN npm run build

# Production stage
FROM node:20-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

EXPOSE 3000

CMD ["node", "dist-server/server.js"]
