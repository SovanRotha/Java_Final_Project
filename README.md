# Java Final

Spring Boot 4.2.0 REST API starter built with Java 21 and Gradle.

## Tech Stack

- **Java:** 21
- **Spring Boot:** 4.2.0
- **Build Tool:** Gradle (`./gradlew`, Gradle 9.9.3)
- **Dependencies:** Spring Web MVC, Spring Data JPA, Validation, H2 Database, H2 Console

## Prerequisites

- JDK 21 installed (`java -version`)
- No global Gradle installation required (use the included `./gradlew` wrapper)

## Quick Start

### 1. Run the application

macOS / Linux:

```bash
./gradlew bootRun
```

Windows:

```bat
gradlew.bat bootRun
```

The server starts on `http://localhost:8080`.

### 2. Verify it works

Check the health endpoint:

```bash
curl http://localhost:8080/api/health
```

Expected response:

```json
{"status":"ok","app":"Java Final"}
```

### 3. Cinema Booking UI

Open `http://localhost:8080` for the interactive Cinema Ticket Booking prototype
(Movie → Location → Showtime → Hall → Seats → Confirmation → Receipt).

- UI files: `src/main/resources/static/`
- Design and Java team split: [docs/UI-DESIGN.md](docs/UI-DESIGN.md)

### 4. H2 Database Console

Open `http://localhost:8080/h2-console` in your browser and connect with:

- **JDBC URL:** `jdbc:h2:mem:javafinal`
- **User Name:** `sa`
- **Password:** *(leave blank)*

## Common Commands

```bash
# Run tests
./gradlew test

# Build executable JAR
./gradlew bootJar

# Run the built JAR
java -jar build/libs/java-final-0.0.1-SNAPSHOT.jar
```

## Project Structure

```text
├── build.gradle
├── settings.gradle
├── gradlew
└── src
    ├── main
    │   ├── java/com/example/javafinal
    │   │   ├── JavaFinalApplication.java
    │   │   └── HealthController.java
    │   └── resources
    │       └── application.properties
    └── test
        └── java/com/example/javafinal
            ├── JavaFinalApplicationTests.java
            └── HealthControllerTests.java
```
