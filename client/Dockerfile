# Basic Dockerfile for frontend
# Note: This is a basic version. Students should optimize it with:
# - Multi-stage builds (build stage + nginx serve stage)
# - Smaller base images (alpine)
# - Security best practices
# - Static file serving optimization

FROM node:22 AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ENV VITE_API_URL=/api
RUN npm run build

FROM nginx:stable-alpine

COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80