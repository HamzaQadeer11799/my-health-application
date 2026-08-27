# -------------------------- 
# 1. Base builder image
# -------------------------- 
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace files
COPY package.json yarn.lock ./
COPY nest-cli.json tsconfig*.json ./

# Copy source code
COPY apps ./apps
COPY libs ./libs

# Install deps
RUN yarn install --frozen-lockfile

# Build ALL NestJS apps
RUN yarn build

# -------------------------- 
# 2. Production image
# -------------------------- 
FROM node:20-alpine AS production

WORKDIR /app

# Install PM2
RUN yarn global add pm2

# Copy package files
COPY package.json yarn.lock ./

# Install production deps only
RUN yarn install --production --frozen-lockfile

# Copy compiled dist folder
COPY --from=builder /app/dist ./dist

# Copy PM2 file
COPY ecosystem.config.js ./

COPY . .
# DO NOT COPY .env
# DO NOT SET DEFAULT ENV VARS
# Let docker-compose inject all environment variables

EXPOSE 3002

CMD ["pm2-runtime", "ecosystem.config.js"]