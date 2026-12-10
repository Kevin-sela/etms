FROM node:20-alpine
WORKDIR /app
RUN corepack enable
COPY . .
RUN pnpm install --filter @etms/api... && pnpm --filter @etms/api prisma:generate
USER node
EXPOSE 4000
CMD ["pnpm", "--filter", "@etms/api", "start"]
