FROM node:alpine
WORKDIR /app

RUN npm install -g pnpm

COPY app/package.json app/pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

COPY app/index.html app/index.js ./

EXPOSE 3000
CMD ["node", "index.js"]
