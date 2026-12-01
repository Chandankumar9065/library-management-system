package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Payment;
import com.example.librarymanagementsystem.repository.PaymentRepository;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController @RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentRepository repo;
    private final StudentRepository students;

    public PaymentController(PaymentRepository repo, StudentRepository students) {
        this.repo = repo;
        this.students = students;
    }

    @GetMapping
    public List<Payment> all(HttpSession session) {
        if (SessionIdentity.isAdmin(session)) {
            return repo.findAll();
        }
        String studentId = SessionIdentity.currentStudent(session, students)
                .map(student -> student.getStudentId())
                .orElse(null);
        if (studentId == null) {
            return List.of();
        }
        return repo.findAll().stream()
                .filter(payment -> studentId.equalsIgnoreCase(payment.getStudentId()))
                .toList();
    }

    @PostMapping
    public Payment add(@RequestBody Payment payment, HttpSession session) {
        if (payment == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment details are required.");
        }
        if (!SessionIdentity.isAdmin(session)) {
            if (!SessionIdentity.ownsStudentId(session, payment.getStudentId(), students)) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You can only submit a payment request for your own account."
                );
            }
            payment.setStatus("Pending");
        }
        if (payment.getPaymentDate() == null) {
            payment.setPaymentDate(LocalDateTime.now());
        }
        if (payment.getStatus() == null) {
            payment.setStatus("Paid");
        }
        return repo.save(payment);
    }
}
