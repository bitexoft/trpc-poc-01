# Dockerfile
# ============================================
# Stage 1: Dependencies installation
# ============================================
FROM node:18-alpine AS deps

WORKDIR /app

# Install libc6-compat for better-sqlite3
RUN apk add --no-cache libc6-compat python3 make g++

# Copy dependency files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# ============================================
# Stage 2: Builder (compile Next.js)
# ============================================
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependencies from previous stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Create directory for database
RUN mkdir -p server/db

# Environment variables for build
ENV NEXT_TELEMETRY_DISABLED 1
ENV NODE_ENV production

# Build Next.js
RUN npm run build

# ============================================
# Stage 3: Runner (final production image)
# ============================================
FROM node:18-alpine AS runner

WORKDIR /app

# Install system dependencies for SQLite
RUN apk add --no-cache libc6-compat

# Environment variables
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV PORT 3000

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy public files
COPY --from=builder /app/public ./public

# Copy Next.js build files
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy server files (routers and db)
COPY --from=builder --chown=nextjs:nodejs /app/server ./server

# Create database directory with permissions
RUN mkdir -p /app/server/db && \
    chown -R nextjs:nodejs /app/server/db

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start command
CMD ["node", "server.js"]