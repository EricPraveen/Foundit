# Stage 1: Build with pre-installed Maven + JDK 21 (avoids mvnw download/unzip issues on Alpine)
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Copy pom.xml first to leverage Docker layer caching for dependencies
COPY pom.xml ./
RUN mvn dependency:go-offline -B

# Copy source and build fat JAR (tests run in CI)
COPY src ./src
RUN mvn package -DskipTests -B

# Stage 2: Minimal JRE runtime tuned for Render Free Tier (512MB RAM, 0.1 CPU)
FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

# Run as non-root user for security
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

COPY --from=builder /app/target/campusfind-backend-*.jar app.jar

EXPOSE 8080

# JVM flags tuned for 512MB RAM container & faster cold starts on 0.1 vCPU:
# - UseSerialGC: minimal GC memory footprint vs G1GC on small containers
# - Xms128m / Xmx280m + MaxMetaspaceSize=128m: leaves headroom for OS & thread stacks to avoid OOM-kill
# - TieredStopAtLevel=1: faster cold-start boot & lower JIT code-cache memory
ENV SPRING_PROFILES_ACTIVE=prod
ENV JAVA_OPTS="-XX:+UseSerialGC -Xms128m -Xmx280m -XX:MaxMetaspaceSize=128m -XX:TieredStopAtLevel=1 -Djava.security.egd=file:/dev/./urandom"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -Dserver.port=${PORT:-8080} -jar app.jar"]
