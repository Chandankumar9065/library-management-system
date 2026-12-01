package com.example.librarymanagementsystem.controller;
import com.example.librarymanagementsystem.entity.Subscription;
import com.example.librarymanagementsystem.repository.SubscriptionRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/subscriptions")
public class SubscriptionController { private final SubscriptionRepository repo; public SubscriptionController(SubscriptionRepository r){repo=r;} @GetMapping public List<Subscription> all(){return repo.findAll();} @PostMapping public Subscription add(@RequestBody Subscription s){return repo.save(s);} @PutMapping("/{id}") public Subscription update(@PathVariable Long id,@RequestBody Subscription s){Subscription x=repo.findById(id).orElseThrow();x.setStudentId(s.getStudentId());x.setStudentName(s.getStudentName());x.setPlan(s.getPlan());x.setFee(s.getFee());x.setPaymentStatus(s.getPaymentStatus());x.setStartDate(s.getStartDate());x.setExpiryDate(s.getExpiryDate());return repo.save(x);} @DeleteMapping("/{id}") public void delete(@PathVariable Long id){repo.deleteById(id);} }
