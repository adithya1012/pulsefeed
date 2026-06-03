FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json

RUN npm ci

COPY apps/frontend ./apps/frontend

RUN npm run build --workspace frontend

FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json

RUN npm ci --omit=dev

COPY --from=builder /app/apps/frontend/.next ./apps/frontend/.next
COPY --from=builder /app/apps/frontend/src ./apps/frontend/src
COPY --from=builder /app/apps/frontend/next.config.ts ./apps/frontend/next.config.ts
COPY --from=builder /app/apps/frontend/postcss.config.mjs ./apps/frontend/postcss.config.mjs
COPY --from=builder /app/apps/frontend/tsconfig.json ./apps/frontend/tsconfig.json
COPY --from=builder /app/apps/frontend/next-env.d.ts ./apps/frontend/next-env.d.ts

EXPOSE 3000

CMD ["npm", "run", "start", "--workspace", "frontend"]