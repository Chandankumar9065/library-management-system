# Library Management System

A Spring Boot and MySQL web application for managing library books, students, memberships, and issue/return records.

## Requirements

- JDK 17 or newer
- MySQL 8

## Run locally on Windows

1. Start MySQL and create the database:

   ```sql
   CREATE DATABASE library_management;
   ```

2. Copy `application-local.properties.example` to `application-local.properties` and set your MySQL password in the copied file. The local file is ignored by Git.
3. Open this folder in VS Code and select **Terminal → Run Task → Run Library Management System**.
4. Open [http://localhost:8081](http://localhost:8081).

Alternatively, set the `DB_PASSWORD` environment variable and run `.\mvnw.cmd spring-boot:run` in PowerShell.

## Account behavior

- Public registration creates student accounts only. The email address is the login ID, and a Student ID is generated automatically.
- Changing a password requires the current password.

## Tests

Run the backend tests with:

```powershell
.\mvnw.cmd test
```
