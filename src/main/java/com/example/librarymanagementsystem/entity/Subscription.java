package com.example.librarymanagementsystem.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name="subscriptions")
public class Subscription {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    private String studentId;
    private String studentName;
    private String plan;
    private double fee;
    private String paymentStatus;
    private LocalDate startDate;
    private LocalDate expiryDate;
    public Subscription(){}
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getStudentId(){return studentId;} public void setStudentId(String v){studentId=v;}
    public String getStudentName(){return studentName;} public void setStudentName(String v){studentName=v;}
    public String getPlan(){return plan;} public void setPlan(String v){plan=v;}
    public double getFee(){return fee;} public void setFee(double v){fee=v;}
    public String getPaymentStatus(){return paymentStatus;} public void setPaymentStatus(String v){paymentStatus=v;}
    public LocalDate getStartDate(){return startDate;} public void setStartDate(LocalDate v){startDate=v;}
    public LocalDate getExpiryDate(){return expiryDate;} public void setExpiryDate(LocalDate v){expiryDate=v;}
}
