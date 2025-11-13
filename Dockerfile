# 1. Imagem base
FROM node:18-alpine AS builder

# 2. Diretório da app
WORKDIR /app

# 3. Instalar deps
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm \
    && pnpm install

# 4. Copiar o resto do projeto
COPY . .

# 5. Build da aplicação
RUN pnpm build

# 6. Segunda etapa, mais leve
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

RUN npm install -g pnpm && pnpm install --prod

EXPOSE 3000

CMD ["pnpm", "start"]
