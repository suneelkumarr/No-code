# Multi-stage build for optimized image size
FROM node:18-alpine AS builder

# Install Python and build dependencies for native modules
RUN apk add --no-cache python3 make g++

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/

# Build TypeScript
RUN npm run build

# Production stage
FROM node:18-alpine AS production

# Install runtime dependencies
RUN apk add --no-cache \
    curl \
    tini \
    dumb-init

# Create app user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S inference -u 1001

# Set working directory
WORKDIR /app

# Copy built application
COPY --from=builder --chown=inference:nodejs /app/dist ./dist
COPY --from=builder --chown=inference:nodejs /app/node_modules ./node_modules

# Create necessary directories
RUN mkdir -p /app/logs /app/models /app/uploads && \
    chown -R inference:nodejs /app

# Switch to non-root user
USER inference

# Expose ports
EXPOSE 3000 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/v1/health || exit 1

# Use tini as init system
ENTRYPOINT ["tini", "--"]

# Start the application
CMD ["node", "dist/index.js"]