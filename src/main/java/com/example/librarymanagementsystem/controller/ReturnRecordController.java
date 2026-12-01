package com.example.librarymanagementsystem.controller;
import com.example.librarymanagementsystem.entity.ReturnRecord;
import com.example.librarymanagementsystem.repository.ReturnRecordRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/returns")
public class ReturnRecordController { private final ReturnRecordRepository repo; public ReturnRecordController(ReturnRecordRepository r){repo=r;} @GetMapping public List<ReturnRecord> all(){return repo.findAll();} }
