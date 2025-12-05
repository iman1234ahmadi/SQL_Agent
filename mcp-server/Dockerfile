FROM node:20-alpine AS base
WORKDIR /app
COPY package.json tsconfig.json ./
COPY src ./src
RUN npm i --production=false && npm run build && npm prune --production

FROM node:20-alpine
WORKDIR /app
COPY --from=base /app/package.json ./
COPY --from=base /app/dist ./dist
RUN npm i --production
ENV NODE_ENV=production
EXPOSE 3001
CMD ["node", "dist/index.js"]

