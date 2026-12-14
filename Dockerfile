# ---- build client ----
FROM node:22-alpine AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ---- build server ----
FROM node:22-alpine AS server
RUN apk add --no-cache openssl
WORKDIR /app/server
COPY server/package*.json ./
COPY server/prisma ./prisma
RUN npm ci
COPY server/ ./
RUN npm run build && npm prune --omit=dev

# ---- runtime ----
FROM node:22-alpine
RUN apk add --no-cache openssl
ENV NODE_ENV=production
WORKDIR /app/server
COPY --from=server /app/server/node_modules ./node_modules
COPY --from=server /app/server/dist ./dist
COPY --from=server /app/server/prisma ./prisma
COPY --from=server /app/server/package.json ./
COPY --from=client /app/client/dist /app/client/dist
# Run as the unprivileged user that ships with the node image.
USER node
EXPOSE 3000
# Apply migrations, seed demo data (idempotent), start the API + static client.
CMD ["npm", "run", "start:prod"]
