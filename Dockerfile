# Stage 1: Build Admin React SPA (/admin/)
FROM node:20-alpine AS admin-build
WORKDIR /app/admin-frontend
COPY admin-frontend/package*.json ./
RUN npm ci
COPY admin-frontend/ ./
RUN npm run build

# Stage 2: Build Customer React SPA (/customer/)
FROM node:20-alpine AS user-build
WORKDIR /app/user-frontend
COPY user-frontend/package*.json ./
RUN npm ci
COPY user-frontend/ ./
RUN npm run build

# Stage 3: Build Spring Boot JAR (Java 21)
FROM eclipse-temurin:21-jdk-alpine AS backend-build
WORKDIR /app/backend
COPY backend/gradle ./gradle
COPY backend/gradlew backend/build.gradle backend/settings.gradle ./
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon || true
COPY backend/src ./src
COPY --from=admin-build /app/admin-frontend/dist ./src/main/resources/static/admin
COPY --from=user-build /app/user-frontend/dist ./src/main/resources/static/customer
RUN ./gradlew bootJar --no-daemon

# Stage 4: Minimal Runtime Image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=backend-build /app/backend/build/libs/cinema-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "SERVER_PORT=${PORT:-8080} exec java -Xmx384m -jar app.jar"]
