# Library Management System

A Spring Boot and MySQL web application for managing library books, students, memberships, and issue/return records.

## Live Demo

- Short link: [https://is.gd/librarymanagementsystem](https://is.gd/librarymanagementsystem)
- Direct Railway link: [https://library-management-system-production-da47416f.up.railway.app](https://library-management-system-production-da47416f.up.railway.app)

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

## Deploy to Railway

1. Create a Railway project from this GitHub repository and add a MySQL service.
2. On the application service, set `SPRING_PROFILES_ACTIVE` to `production`.
3. Configure these application variables using Railway's reference syntax (replace `MySQL` if your database service has a different name):

   ```text
   SPRING_DATASOURCE_URL=jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}
   SPRING_DATASOURCE_USERNAME=${{MySQL.MYSQLUSER}}
   SPRING_DATASOURCE_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   ADMIN_USERNAME=your-admin-login
   ADMIN_PASSWORD=a-unique-random-password-at-least-16-characters
   ```

   Enter `ADMIN_PASSWORD` directly in Railway's Variables page; never commit it or share it in chat. Railway supplies `PORT` to the container automatically.
4. Deploy the application service and open the generated public domain. The first production start creates only the configured admin account; students can register through the app.

This deploy starts with a new, empty Railway database; it does not copy local student/library records. Railway's Free plan has limited monthly usage and may sleep when idle or stop when its included usage is exhausted. Do not enable a paid plan unless you explicitly choose to.

## Tests

Run the backend tests with:

```powershell
.\mvnw.cmd test
```
