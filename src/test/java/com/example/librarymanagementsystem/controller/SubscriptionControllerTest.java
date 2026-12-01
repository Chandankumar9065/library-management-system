package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.entity.Subscription;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.repository.SubscriptionRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SubscriptionControllerTest {

    private final SubscriptionRepository subscriptions = mock(SubscriptionRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final SubscriptionController controller =
            new SubscriptionController(subscriptions, students);

    @Test
    void studentRequestIsScopedAndRemainsPending() {
        Student student = student("STU1");
        when(students.findByEmailIgnoreCase("student@example.com"))
                .thenReturn(Optional.of(student));
        when(subscriptions.save(any(Subscription.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        Subscription subscription = new Subscription();
        subscription.setStudentId("STU1");
        subscription.setStudentName("Forged Name");
        subscription.setPaymentStatus("Paid");

        Subscription saved = controller.add(subscription, studentSession());

        assertEquals("Library Student", saved.getStudentName());
        assertEquals("Pending", saved.getPaymentStatus());
        verify(subscriptions).save(subscription);
    }

    @Test
    void studentCannotRequestSubscriptionForAnotherStudent() {
        Subscription subscription = new Subscription();
        subscription.setStudentId("STU2");

        assertThrows(
                ResponseStatusException.class,
                () -> controller.add(subscription, studentSession())
        );
        verify(subscriptions, never()).save(any(Subscription.class));
    }

    private HttpSession studentSession() {
        HttpSession session = new MockHttpServletRequest().getSession();
        session.setAttribute(SessionIdentity.USERNAME_ATTRIBUTE, "student@example.com");
        session.setAttribute(SessionIdentity.ROLE_ATTRIBUTE, "student");
        return session;
    }

    private Student student(String studentId) {
        Student student = new Student();
        student.setStudentId(studentId);
        student.setName("Library Student");
        student.setEmail("student@example.com");
        return student;
    }
}
