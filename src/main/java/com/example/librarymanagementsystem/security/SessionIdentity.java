package com.example.librarymanagementsystem.security;

import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.StudentRepository;
import jakarta.servlet.http.HttpSession;

import java.util.Optional;

public final class SessionIdentity {

    public static final String USERNAME_ATTRIBUTE = "authenticatedUsername";
    public static final String ROLE_ATTRIBUTE = "authenticatedRole";

    private SessionIdentity() {
    }

    public static String username(HttpSession session) {
        Object username = session == null ? null : session.getAttribute(USERNAME_ATTRIBUTE);
        return username instanceof String value ? value : null;
    }

    public static boolean isAdmin(HttpSession session) {
        Object role = session == null ? null : session.getAttribute(ROLE_ATTRIBUTE);
        return "admin".equals(role);
    }

    public static Optional<Student> currentStudent(
            HttpSession session,
            StudentRepository students
    ) {
        String username = username(session);
        return username == null
                ? Optional.empty()
                : students.findByEmailIgnoreCase(username);
    }

    public static boolean ownsStudentId(
            HttpSession session,
            String studentId,
            StudentRepository students
    ) {
        if (isAdmin(session)) {
            return true;
        }
        return currentStudent(session, students)
                .map(Student::getStudentId)
                .filter(id -> id != null && id.equalsIgnoreCase(studentId))
                .isPresent();
    }
}
