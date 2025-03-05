FROM coreops/dependencies:latest AS dependencies

FROM node:20-alpine
WORKDIR /app/src 
COPY --from=dependencies /app/node_modules /app/node_modules
COPY ./src /src

CMD ["node", "server.js"]
