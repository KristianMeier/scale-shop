# One image, used by the app copies, the worker and the setup job.
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY public ./public
CMD ["node", "src/server.js"]
