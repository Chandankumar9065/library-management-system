package com.example.librarymanagementsystem.controller;
import com.example.librarymanagementsystem.entity.ReturnRecord;
import com.example.librarymanagementsystem.repository.ReturnRecordRepository;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController @RequestMapping("/api/returns")
public class ReturnRecordController {
    private final ReturnRecordRepository repo;
    private final StudentRepository students;

    public ReturnRecordController(ReturnRecordRepository repo, StudentRepository students) {
        this.repo = repo;
        this.students = students;
    }

    @GetMapping
    public List<ReturnRecord> all(HttpSession session) {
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
                .filter(record -> studentId.equalsIgnoreCase(record.getStudentId()))
                .toList();
    }
}
