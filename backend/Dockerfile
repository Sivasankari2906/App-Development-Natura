FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --no-create-home natura
COPY --from=build /app/target/SpringBootEmp-0.0.1-SNAPSHOT.jar app.jar
USER natura
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
