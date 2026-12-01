package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.StudentRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentRepository repo;
    public StudentController(StudentRepository repo){this.repo=repo;}
    @GetMapping public List<Student> all(){return repo.findAll();}
    @GetMapping("/{id}") public Student one(@PathVariable Long id){return repo.findById(id).orElse(null);}
    @PostMapping public Student add(@RequestBody Student s){return repo.save(s);}
    @PutMapping("/{id}") public Student update(@PathVariable Long id,@RequestBody Student s){
        Student x=repo.findById(id).orElseThrow(); x.setName(s.getName()); x.setEmail(s.getEmail()); x.setPhone(s.getPhone());
        if(s.getStudentId()!=null&&!s.getStudentId().isBlank()) x.setStudentId(s.getStudentId());
        if(s.getSubscription()!=null) x.setSubscription(s.getSubscription()); x.setBooksIssued(s.getBooksIssued()); return repo.save(x);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){repo.deleteById(id);}
}
