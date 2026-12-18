# ---------- Frontend build ----------
FROM node:lts-alpine AS web-builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.ts ./
COPY public ./public
COPY src ./src

ARG VITE_ASSISTANT_AI_ENDPOINT=
ENV VITE_ASSISTANT_AI_ENDPOINT=${VITE_ASSISTANT_AI_ENDPOINT}

RUN npm run build

# ---------- Frontend runtime (Nginx) ----------
FROM nginx:alpine AS web

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-builder /app/dist /usr/share/nginx/html

EXPOSE 80

# ---------- API dependencies and SQLite database ----------
FROM node:lts-slim AS api-builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY database ./database
RUN npm run db:init

# ---------- API runtime ----------
FROM node:lts-slim AS api

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    API_PORT=3001

COPY --from=api-builder /app/package.json ./package.json
COPY --from=api-builder /app/node_modules ./node_modules
COPY --from=api-builder /app/database ./database
COPY server ./server

RUN chown -R node:node /app
USER node

EXPOSE 3001

CMD ["node", "server/index.js"]
