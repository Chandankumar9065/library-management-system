# Library Management System

A Spring Boot and MySQL web application for managing library books, students, memberships, and issue/return records.

## Live Demo

- Live Render link: [https://library-management-system-0xa6.onrender.com](https://library-management-system-0xa6.onrender.com)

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
- Library APIs require a server-side session. Student sessions only receive their own student, issue, return, subscription, and payment records; administrative changes require an administrator account.
- Student subscription submissions are pending requests only; this project does not collect or process real payments.
- The default `admin` / `admin123` and `student` / `student123` accounts are for local development only. Production mode disables them and requires a separately configured administrator password.

## Deploy to Render (Docker) + TiDB Cloud (MySQL)

1. Create a free **TiDB Cloud Starter** (MySQL-compatible) cluster and create the `library_management` database.
2. Create a **Web Service** on Render using this repository with **Docker** runtime (`Free` instance type).
3. Configure these environment variables on Render:

   ```text
   SPRING_PROFILES_ACTIVE=production
   SPRING_DATASOURCE_URL=jdbc:mysql://<TIDB_HOST>:4000/library_management?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3
   SPRING_DATASOURCE_USERNAME=<TIDB_USERNAME>
   SPRING_DATASOURCE_PASSWORD=<TIDB_PASSWORD>
   ADMIN_USERNAME=your-admin-login
   ADMIN_PASSWORD=a-unique-random-password-at-least-16-characters
   ```

   Enter `ADMIN_PASSWORD` and `SPRING_DATASOURCE_PASSWORD` directly in Render's Environment Variables page; never commit them or share them in chat. Render supplies `PORT` automatically.
4. Deploy the service and open the generated `onrender.com` URL. The first production start creates only the configured admin account; students can register through the app.

This deploy starts with a new, empty database; it does not copy local student/library records. Render's Free plan sleeps after inactivity and may take ~50–100 seconds to wake on the next request.

## Tests

Run the backend tests with:

```powershell
.\mvnw.cmd test
```
