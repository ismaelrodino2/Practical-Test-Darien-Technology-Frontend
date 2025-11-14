# Imagem base para desenvolvimento
FROM node:22-alpine

# Diretório da app
WORKDIR /app

# Instalar pnpm globalmente
RUN npm install -g pnpm

# Copiar arquivos de dependências
COPY package.json pnpm-lock.yaml ./

# Instalar todas as dependências (incluindo devDependencies para desenvolvimento)
RUN pnpm install

# Expor a porta
EXPOSE 3000

# Comando padrão (será sobrescrito pelo docker-compose para dev)
CMD ["pnpm", "dev"]
