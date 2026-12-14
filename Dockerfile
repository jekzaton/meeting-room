<<<<<<< HEAD
# 1. Base Image
FROM node:22-alpine AS base
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

# 2. Dependencies Stage
FROM base AS deps
=======
FROM node:22-alpine AS deps
WORKDIR /app
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
COPY package.json package-lock.json* ./
COPY prisma ./prisma/
RUN npm ci

<<<<<<< HEAD
# 3. Migrator Stage (สำหรับรัน Prisma DB Push & Seed)
FROM deps AS migrator
COPY prisma ./prisma/
RUN npx prisma generate

# 4. Builder Stage (Build Next.js Production)
FROM deps AS builder
ARG NEXT_PUBLIC_BASE_PATH=/meeting-room
ENV NEXT_PUBLIC_BASE_PATH=${NEXT_PUBLIC_BASE_PATH}
ENV NEXT_TELEMETRY_DISABLED=1

COPY . .
RUN npx prisma generate
RUN npm run build

# 5. Production Runner (รันที่พอร์ต 3000)
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# สร้าง group/user ด้วย Flag มาตรฐานของ Alpine Linux (BusyBox)
RUN addgroup -g 1001 -S nodejs && \
    adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=1001:1001 /app/.next/standalone ./
COPY --from=builder --chown=1001:1001 /app/.next/static ./.next/static
COPY --from=builder --chown=1001:1001 /app/prisma ./prisma

RUN mkdir -p /app/public/uploads/rooms /app/public/uploads/guides && \
    chown -R 1001:1001 /app/public/uploads

USER 1001:1001
EXPOSE 3000

CMD ["node", "server.js"]
=======
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_PUBLIC_BASE_PATH=/meeting-room
RUN npx prisma generate
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_PUBLIC_BASE_PATH=/meeting-room
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
