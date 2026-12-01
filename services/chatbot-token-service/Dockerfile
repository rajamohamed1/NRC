# --- Build stage ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B clean package -DskipTests

# --- Runtime stage ---
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S chatbot && adduser -S chatbot -G chatbot
WORKDIR /app
COPY --from=build /build/target/chatbot-token-service.jar app.jar
USER chatbot

# This service must never be reached directly from the internet - only through the
# reverse proxy / gateway that also fronts the Liferay site (same-origin routing).
EXPOSE 8081

HEALTHCHECK --interval=30s --timeout=3s --start-period=20s \
	CMD wget -qO- http://127.0.0.1:8081/internal/actuator/health | grep -q '"status":"UP"' || exit 1

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
