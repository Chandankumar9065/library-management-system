package com.example.librarymanagementsystem.controller;
import com.example.librarymanagementsystem.entity.Payment;
import com.example.librarymanagementsystem.repository.PaymentRepository;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
@RestController @RequestMapping("/api/payments")
public class PaymentController { private final PaymentRepository repo; public PaymentController(PaymentRepository r){repo=r;} @GetMapping public List<Payment> all(){return repo.findAll();} @PostMapping public Payment add(@RequestBody Payment p){if(p.getPaymentDate()==null)p.setPaymentDate(LocalDateTime.now());if(p.getStatus()==null)p.setStatus("Paid");return repo.save(p);} }
