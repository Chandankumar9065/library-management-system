package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Payment;
import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.PaymentRepository;
import com.example.librarymanagementsystem.repository.StudentRepository;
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

class PaymentControllerTest {

    private final PaymentRepository payments = mock(PaymentRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final PaymentController controller = new PaymentController(payments, students);

    @Test
    void studentCannotMarkTheirOwnPaymentRequestAsPaid() {
        Student student = student("STU1");
        when(students.findByEmailIgnoreCase("student@example.com"))
                .thenReturn(Optional.of(student));
        when(payments.save(any(Payment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        Payment payment = new Payment();
        payment.setStudentId("STU1");
        payment.setStatus("Paid");

        Payment saved = controller.add(payment, studentSession());

        assertEquals("Pending", saved.getStatus());
        verify(payments).save(payment);
    }

    @Test
    void studentCannotSubmitPaymentForAnotherStudent() {
        Payment payment = new Payment();
        payment.setStudentId("STU2");

        assertThrows(
                ResponseStatusException.class,
                () -> controller.add(payment, studentSession())
        );
        verify(payments, never()).save(any(Payment.class));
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
