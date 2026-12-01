package com.example.librarymanagementsystem;

import com.example.librarymanagementsystem.entity.User;
import com.example.librarymanagementsystem.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;

@SpringBootApplication
public class LibraryManagementSystemApplication {
    public static void main(String[] args) { SpringApplication.run(LibraryManagementSystemApplication.class, args); }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    CommandLineRunner seedUsers(
            UserRepository repo,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed-default-users:true}") boolean seedDefaultUsers,
            @Value("${app.admin.username:}") String adminUsername,
            @Value("${app.admin.password:}") String adminPassword
    ) {
        return args -> {
            if (seedDefaultUsers) {
                seedUser(repo, passwordEncoder, "admin", "admin123", "admin");
                seedUser(repo, passwordEncoder, "student", "student123", "student");
                return;
            }

            if (adminUsername.isBlank()
                    || adminPassword.isBlank()
                    || adminPassword.getBytes(StandardCharsets.UTF_8).length < 16
                    || adminPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
                throw new IllegalStateException(
                        "Production requires ADMIN_USERNAME and an ADMIN_PASSWORD of 16 to 72 UTF-8 bytes."
                );
            }
            seedUser(repo, passwordEncoder, adminUsername.trim(), adminPassword, "admin");
        };
    }

    private void seedUser(
            UserRepository repo,
            PasswordEncoder passwordEncoder,
            String username,
            String password,
            String role
    ) {
        repo.findByUsernameIgnoreCase(username).ifPresentOrElse(
                user -> {
                    user.setRole(role);
                    if (!isEncodedPassword(user.getPassword())) {
                        user.setPassword(passwordEncoder.encode(user.getPassword()));
                    }
                    repo.save(user);
                },
                () -> {
                    User user = new User();
                    user.setUsername(username);
                    user.setPassword(passwordEncoder.encode(password));
                    user.setRole(role);
                    user.setActive(true);
                    repo.save(user);
                }
        );
    }

    private boolean isEncodedPassword(String password) {
        return password != null
                && (password.startsWith("$2a$")
                || password.startsWith("$2b$")
                || password.startsWith("$2y$"));
    }
}
