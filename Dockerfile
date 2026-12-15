# YMC Store – Produktions-Image (Next.js standalone, SQLite im Volume /data)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 DATA_DIR=/data
RUN addgroup -S ymc && adduser -S ymc -G ymc && mkdir -p /data && chown ymc:ymc /data
COPY --from=build --chown=ymc:ymc /app/.next/standalone ./
COPY --from=build --chown=ymc:ymc /app/.next/static ./.next/static
COPY --from=build --chown=ymc:ymc /app/public ./public
USER ymc
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server.js"]
