package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Subscription;
import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.repository.SubscriptionRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionRepository repo;
    private final StudentRepository students;

    public SubscriptionController(SubscriptionRepository repo, StudentRepository students) {
        this.repo = repo;
        this.students = students;
    }

    @GetMapping
    public List<Subscription> all(HttpSession session) {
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
                .filter(subscription -> studentId.equalsIgnoreCase(subscription.getStudentId()))
                .toList();
    }

    @PostMapping
    public Subscription add(@RequestBody Subscription subscription, HttpSession session) {
        if (subscription == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Subscription details are required."
            );
        }
        if (!SessionIdentity.isAdmin(session)) {
            Student student = SessionIdentity.currentStudent(session, students)
                    .filter(current -> current.getStudentId() != null
                            && current.getStudentId().equalsIgnoreCase(subscription.getStudentId()))
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only request a subscription for your own account."
                    ));
            subscription.setStudentName(student.getName());
            subscription.setPaymentStatus("Pending");
        }
        return repo.save(subscription);
    }

    @PutMapping("/{id}")
    public Subscription update(@PathVariable Long id, @RequestBody Subscription subscription) {
        Subscription existing = repo.findById(id).orElseThrow();
        existing.setStudentId(subscription.getStudentId());
        existing.setStudentName(subscription.getStudentName());
        existing.setPlan(subscription.getPlan());
        existing.setFee(subscription.getFee());
        existing.setPaymentStatus(subscription.getPaymentStatus());
        existing.setStartDate(subscription.getStartDate());
        existing.setExpiryDate(subscription.getExpiryDate());
        return repo.save(existing);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }
}
