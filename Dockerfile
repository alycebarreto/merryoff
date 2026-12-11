FROM node:22-alpine
WORKDIR /app
COPY server.mjs game-api.mjs game.js quote-deck.json Merry-OFF-Christmas-2026.html ./
RUN mkdir /app/dados && chown node:node /app/dados
USER node
EXPOSE 8788
CMD ["node", "server.mjs", "--lan"]
