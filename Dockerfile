# Agent Hub
FROM oven/bun:1-alpine AS base
WORKDIR /app

# Install git for GitService
RUN apk add --no-cache git

# Install dependencies
FROM base AS deps
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile || bun install

# Build
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun build src/index.ts --outdir ./dist --target=bun

# Production
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -g 1001 -S nodejs
RUN adduser -S agent -u 1001

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

USER agent

EXPOSE 3000

CMD ["bun", "run", "dist/index.js"]