package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentRepository repo;
    public StudentController(StudentRepository repo){this.repo=repo;}
    @GetMapping
    public List<Student> all(HttpSession session) {
        if (SessionIdentity.isAdmin(session)) {
            return repo.findAll();
        }
        return SessionIdentity.currentStudent(session, repo)
                .map(List::of)
                .orElseGet(List::of);
    }

    @GetMapping("/{id}")
    public Student one(@PathVariable Long id, HttpSession session) {
        Student student = repo.findById(id).orElse(null);
        if (student == null || SessionIdentity.isAdmin(session)) {
            return student;
        }
        boolean isOwner = SessionIdentity.currentStudent(session, repo)
                .map(current -> Objects.equals(current.getId(), student.getId()))
                .orElse(false);
        if (!isOwner) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found.");
        }
        return student;
    }

    @PostMapping public Student add(@RequestBody Student s){return repo.save(s);}
    @PutMapping("/{id}") public Student update(@PathVariable Long id,@RequestBody Student s){
        Student x=repo.findById(id).orElseThrow(); x.setName(s.getName()); x.setEmail(s.getEmail()); x.setPhone(s.getPhone());
        if(s.getStudentId()!=null&&!s.getStudentId().isBlank()) x.setStudentId(s.getStudentId());
        if(s.getSubscription()!=null) x.setSubscription(s.getSubscription()); x.setBooksIssued(s.getBooksIssued()); return repo.save(x);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){repo.deleteById(id);}
}
