FROM node:24-slim AS builder
WORKDIR /app

COPY client/package*.json ./client/
RUN npm --prefix client ci

COPY client/ ./client/
RUN npm --prefix client run build

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3020
ENV HOST=0.0.0.0

COPY package*.json ./
RUN npm ci --omit=dev

COPY server/ ./server/
COPY --from=builder /app/client/dist ./client/dist

RUN mkdir -p /app/data
EXPOSE 3020

CMD ["node", "server/index.js"]
