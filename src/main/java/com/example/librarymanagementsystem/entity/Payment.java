package com.example.librarymanagementsystem.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="payments")
public class Payment {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    private String studentId;
    private String plan;
    private double amount;
    private String method;
    private String status;
    private LocalDateTime paymentDate;
    public Payment(){}
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getStudentId(){return studentId;} public void setStudentId(String v){studentId=v;}
    public String getPlan(){return plan;} public void setPlan(String v){plan=v;}
    public double getAmount(){return amount;} public void setAmount(double v){amount=v;}
    public String getMethod(){return method;} public void setMethod(String v){method=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;}
    public LocalDateTime getPaymentDate(){return paymentDate;} public void setPaymentDate(LocalDateTime v){paymentDate=v;}
}
