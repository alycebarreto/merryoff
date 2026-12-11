FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build:offline && rm -rf node_modules && mkdir /app/dados && chown node:node /app/dados
USER node
EXPOSE 8788
CMD ["node", "server.mjs", "--lan"]
