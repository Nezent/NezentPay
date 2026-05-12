# Multi-stage build for NezentPay Web Application
# Stage 1: Dependencies
FROM oven/bun:latest AS dependencies
WORKDIR /app

# Copy package.json and bun.lock
COPY package.json bun.lock ./

# Install dependencies
RUN bun install --frozen-lockfile

# Stage 2: Build
FROM oven/bun:latest AS builder
WORKDIR /app

# Copy dependencies from previous stage
COPY --from=dependencies /app/node_modules ./node_modules

# Copy application source
COPY . .

# Build the application
RUN bun run build

# Stage 3: Development (optional, for local development)
FROM oven/bun:latest AS development
WORKDIR /app

# Copy dependencies
COPY --from=dependencies /app/node_modules ./node_modules

# Copy application source
COPY . .

# Create necessary directories for volume mounts
RUN mkdir -p /app/src /app/public

# Set environment variable to handle cross-device link issues
ENV VITE_CHOKIDAR_USEPOLLING=true

# Expose Vite dev server port
EXPOSE 5173

# Run development server with polling for file changes
CMD ["bun", "run", "dev"]

# Stage 4: Production
FROM oven/bun:latest AS production
WORKDIR /app

# Copy built application from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/wrangler.jsonc ./wrangler.jsonc

# Install production dependencies only
COPY --from=dependencies /app/node_modules ./node_modules

# Install wrangler for production runtime
RUN bun install -g wrangler

# Expose port for production server
EXPOSE 8787

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD bun --version || exit 1

# Run production preview
CMD ["bun", "run", "preview"]
