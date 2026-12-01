package com.example.librarymanagementsystem;

import com.example.librarymanagementsystem.controller.UserController;
import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.entity.User;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import org.mockito.ArgumentCaptor;

class UserControllerTest {

    private final UserRepository users = mock(UserRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final UserController controller =
            new UserController(users, students, passwordEncoder);

    @Test
    void registrationCreatesStudentIdAndStoresHashedPassword() {
        when(users.findByUsernameIgnoreCase("asha@example.com")).thenReturn(Optional.empty());
        when(students.findByEmailIgnoreCase("asha@example.com")).thenReturn(Optional.empty());
        when(students.findByStudentId(anyString())).thenReturn(Optional.empty());
        when(students.save(any(Student.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserController.RegistrationRequest request = new UserController.RegistrationRequest();
        request.fullName = "Asha Sharma";
        request.email = "Asha@Example.com";
        request.phone = "9000000000";
        request.password = "libraryPass123";

        UserController.LoginResponse response = controller.register(request);
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(users).save(userCaptor.capture());
        String encodedPassword = userCaptor.getValue().getPassword();

        assertTrue(response.success);
        assertTrue(response.studentId.matches("STU[A-F0-9]{8}"));
        assertNotEquals(request.password, encodedPassword);
        assertTrue(passwordEncoder.matches(request.password, encodedPassword));
        verify(students).save(any(Student.class));
    }

    @Test
    void duplicateEmailCannotRegisterAnotherAccount() {
        when(users.findByUsernameIgnoreCase("asha@example.com"))
                .thenReturn(Optional.of(new User()));

        UserController.RegistrationRequest request = new UserController.RegistrationRequest();
        request.fullName = "Asha Sharma";
        request.email = "asha@example.com";
        request.password = "libraryPass123";

        assertThrows(ResponseStatusException.class, () -> controller.register(request));
        verify(users, never()).save(any(User.class));
        verify(students, never()).save(any(Student.class));
    }

    @Test
    void passwordChangeRequiresCurrentPasswordAndStoresNewHash() {
        User user = new User();
        user.setUsername("asha@example.com");
        user.setPassword(passwordEncoder.encode("oldPassword123"));
        user.setRole("student");
        when(users.findByUsernameIgnoreCase(anyString()))
                .thenReturn(Optional.of(user));
        when(users.save(user)).thenReturn(user);

        UserController.ChangePasswordRequest request = new UserController.ChangePasswordRequest();
        request.username = "asha@example.com";
        request.currentPassword = "wrongPassword";
        request.newPassword = "newPassword123";

        assertFalse(controller.changePassword(request).success);
        verify(users, never()).save(user);

        request.currentPassword = "oldPassword123";
        assertTrue(controller.changePassword(request).success);
        assertTrue(passwordEncoder.matches("newPassword123", user.getPassword()));
        verify(users).save(user);
    }

    @Test
    void successfulLoginMigratesLegacyPlaintextPasswordToHash() {
        User user = new User();
        user.setUsername("asha@example.com");
        user.setPassword("legacyPassword");
        user.setRole("student");
        user.setActive(true);

        Student student = new Student();
        student.setStudentId("STU12345678");
        when(users.findByUsernameIgnoreCase(anyString()))
                .thenReturn(Optional.of(user));
        when(users.save(user)).thenReturn(user);
        when(students.findByEmailIgnoreCase("asha@example.com"))
                .thenReturn(Optional.of(student));

        UserController.LoginRequest request = new UserController.LoginRequest();
        request.username = "ASHA@example.com";
        request.password = "legacyPassword";

        MockHttpServletRequest servletRequest = new MockHttpServletRequest();
        UserController.LoginResponse response = controller.login(request, servletRequest);

        assertTrue(response.success);
        assertTrue(passwordEncoder.matches("legacyPassword", user.getPassword()));
        assertEquals(student.getStudentId(), response.studentId);
        assertEquals("asha@example.com", servletRequest.getSession(false)
                .getAttribute("authenticatedUsername"));
        assertEquals("student", servletRequest.getSession(false)
                .getAttribute("authenticatedRole"));
        verify(users).save(user);
    }

    @Test
    void loginRoleMismatchDoesNotCreateAnAuthenticatedSession() {
        User user = new User();
        user.setUsername("asha@example.com");
        user.setPassword(passwordEncoder.encode("legacyPassword"));
        user.setRole("student");
        user.setActive(true);
        when(users.findByUsernameIgnoreCase(anyString())).thenReturn(Optional.of(user));

        UserController.LoginRequest request = new UserController.LoginRequest();
        request.username = "asha@example.com";
        request.password = "legacyPassword";
        request.role = "admin";

        MockHttpServletRequest servletRequest = new MockHttpServletRequest();
        UserController.LoginResponse response = controller.login(request, servletRequest);

        assertFalse(response.success);
        assertEquals("student", response.role);
        assertEquals(null, servletRequest.getSession(false));
    }

    @Test
    void registrationRejectsPasswordsOverBcryptByteLimit() {
        UserController.RegistrationRequest request = new UserController.RegistrationRequest();
        request.fullName = "Asha Sharma";
        request.email = "asha@example.com";
        request.password = "é".repeat(37);

        assertThrows(ResponseStatusException.class, () -> controller.register(request));
        verify(users, never()).save(any(User.class));
        verify(students, never()).save(any(Student.class));
    }
}
