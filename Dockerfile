# Stage 1: Build Hono + Vite app
FROM node:20-slim AS app-build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY src/ ./src/
COPY public/ ./public/
COPY index.html tsconfig.json tsconfig.server.json vite.config.ts postcss.config.mjs ./

RUN npm run build

# Stage 2: Build .NET agent
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS dotnet-build

WORKDIR /agent
COPY agent/ ./
RUN dotnet publish -c Release -o /agent/out

# Stage 3: Production image
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runner

# Install Node.js 20
RUN apt-get update && \
    apt-get install -y --no-install-recommends curl ca-certificates && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y --no-install-recommends nodejs && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy Vite assets, Hono server build, and node_modules
COPY --from=app-build /app/dist ./dist
COPY --from=app-build /app/dist-server ./dist-server
COPY --from=app-build /app/node_modules ./node_modules
COPY --from=app-build /app/package.json ./

# Copy .NET agent build output
COPY --from=dotnet-build /agent/out ./agent/

# Copy entrypoint
COPY entrypoint.sh ./
RUN chmod +x entrypoint.sh

EXPOSE 3000

ENV NODE_ENV=production
ENV ASPNETCORE_ENVIRONMENT=Production

CMD ["./entrypoint.sh"]
