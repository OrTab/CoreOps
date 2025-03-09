FROM coreops/dependencies:latest AS dependencies

FROM node:20-alpine AS builder
WORKDIR /src
COPY . .
RUN npm run build-server

FROM node:20-alpine
WORKDIR /src
COPY --from=builder /src/dist/server .
COPY --from=dependencies /app/node_modules ./node_modules

EXPOSE 3000

CMD ["node", "server.js"]
