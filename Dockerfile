FROM node:alpine
WORKDIR /app

RUN npm install -g pnpm

COPY app/package.json app/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY app/tsconfig.json app/index.html ./
COPY app/src ./src
RUN pnpm build

EXPOSE 3000
CMD ["node", "dist/index.js"]
