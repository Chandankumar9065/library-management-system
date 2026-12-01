package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.entity.User;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.repository.UserRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UserRepository users;
    private final StudentRepository students;
    private final PasswordEncoder passwordEncoder;

    public UserController(
            UserRepository users,
            StudentRepository students,
            PasswordEncoder passwordEncoder
    ) {
        this.users = users;
        this.students = students;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    @Transactional
    public LoginResponse register(@RequestBody RegistrationRequest request) {
        if (request == null
                || request.fullName == null
                || request.email == null
                || request.password == null
                || request.fullName.isBlank()
                || request.email.isBlank()
                || !isValidPassword(request.password)
                || !EMAIL_PATTERN.matcher(request.email.trim()).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name, valid email and a password of at least 8 characters and at most 72 UTF-8 bytes are required."
            );
        }

        String email = request.email.trim().toLowerCase(Locale.ROOT);
        if (users.findByUsernameIgnoreCase(email).isPresent()
                || students.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists."
            );
        }

        Student student = new Student();
        student.setName(request.fullName.trim());
        student.setEmail(email);
        student.setPhone(request.phone == null ? "" : request.phone.trim());
        student.setStudentId(generateStudentId());
        student.setBooksIssued(0);
        student.setSubscription("Pending");
        student.setActive(true);

        User user = new User();
        user.setUsername(email);
        user.setPassword(passwordEncoder.encode(request.password));
        user.setRole("student");
        user.setActive(true);

        students.save(student);
        users.save(user);

        return new LoginResponse(true, "student", email, student.getStudentId());
    }

    @PostMapping("/login")
    @Transactional
    public LoginResponse login(
            @RequestBody LoginRequest request,
            HttpServletRequest servletRequest
    ) {
        if (request == null
                || request.username == null
                || request.password == null
                || request.username.isBlank()
                || request.password.isBlank()) {
            return new LoginResponse(false, null, null, null);
        }

        User user = users.findByUsernameIgnoreCase(request.username.trim())
                .filter(User::isActive)
                .filter(candidate -> verifyPassword(candidate, request.password))
                .orElse(null);
        if (user == null) {
            return new LoginResponse(false, null, null, null);
        }

        String role = normalizeRole(user.getRole());
        if (request.role != null && !role.equals(normalizeRole(request.role))) {
            return new LoginResponse(false, role, null, null);
        }

        HttpSession existingSession = servletRequest.getSession(false);
        if (existingSession != null) {
            existingSession.invalidate();
        }
        HttpSession session = servletRequest.getSession(true);
        session.setAttribute(SessionIdentity.USERNAME_ATTRIBUTE, user.getUsername());
        session.setAttribute(SessionIdentity.ROLE_ATTRIBUTE, role);

        return new LoginResponse(
                true,
                role,
                user.getUsername(),
                students.findByEmailIgnoreCase(user.getUsername())
                        .map(Student::getStudentId)
                        .orElse(null)
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest servletRequest) {
        HttpSession session = servletRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/change-password")
    @Transactional
    public ChangePasswordResponse changePassword(@RequestBody ChangePasswordRequest request) {
        if (request == null
                || request.username == null
                || request.currentPassword == null
                || request.newPassword == null
                || request.username.isBlank()
                || request.currentPassword.isBlank()
                || !isValidPassword(request.newPassword)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Login ID, current password and a new password of at least 8 characters (up to 72 UTF-8 bytes) are required."
            );
        }

        User user = users.findByUsernameIgnoreCase(request.username.trim())
                .filter(User::isActive)
                .orElse(null);
        if (user == null || !verifyPassword(user, request.currentPassword)) {
            return new ChangePasswordResponse(false);
        }

        user.setPassword(passwordEncoder.encode(request.newPassword));
        users.save(user);
        return new ChangePasswordResponse(true);
    }

    private boolean verifyPassword(User user, String rawPassword) {
        String storedPassword = user.getPassword();
        if (isEncodedPassword(storedPassword)) {
            return passwordEncoder.matches(rawPassword, storedPassword);
        }
        if (storedPassword != null && storedPassword.equals(rawPassword)) {
            user.setPassword(passwordEncoder.encode(rawPassword));
            users.save(user);
            return true;
        }
        return false;
    }

    private String generateStudentId() {
        String studentId;
        do {
            studentId = "STU" + UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 8)
                    .toUpperCase(Locale.ROOT);
        } while (students.findByStudentId(studentId).isPresent());
        return studentId;
    }

    private boolean isEncodedPassword(String password) {
        return password != null
                && (password.startsWith("$2a$")
                || password.startsWith("$2b$")
                || password.startsWith("$2y$"));
    }

    private boolean isValidPassword(String password) {
        return password.length() >= 8
                && password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }

    private String normalizeRole(String role) {
        if (role == null) {
            return "student";
        }
        String normalized = role.trim().toLowerCase(Locale.ROOT);
        return normalized.equals("admin") || normalized.equals("librarian")
                ? "admin"
                : "student";
    }

    public static class RegistrationRequest {
        public String fullName;
        public String email;
        public String phone;
        public String password;
    }

    public static class LoginRequest {
        public String username;
        public String password;
        public String role;
    }

    public static class ChangePasswordRequest {
        public String username;
        public String currentPassword;
        public String newPassword;
    }

    public static class LoginResponse {
        public boolean success;
        public String role;
        public String username;
        public String studentId;

        public LoginResponse(boolean success, String role, String username, String studentId) {
            this.success = success;
            this.role = role;
            this.username = username;
            this.studentId = studentId;
        }
    }

    public static class ChangePasswordResponse {
        public boolean success;

        public ChangePasswordResponse(boolean success) {
            this.success = success;
        }
    }
}
