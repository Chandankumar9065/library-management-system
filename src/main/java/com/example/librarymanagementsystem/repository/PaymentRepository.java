package com.example.librarymanagementsystem.repository;
import com.example.librarymanagementsystem.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PaymentRepository extends JpaRepository<Payment,Long>{}
