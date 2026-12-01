package com.example.librarymanagementsystem.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name="issues")
public class Issue {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="issue_code", nullable=false, unique=true) private String issueCode;
    private String studentId;
    private String studentName;
    private Long bookId;
    private String bookTitle;
    private LocalDate issueDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private double fine;
    private String status;

    public Issue(){}
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getIssueCode(){return issueCode;} public void setIssueCode(String v){issueCode=v;}
    public String getStudentId(){return studentId;} public void setStudentId(String v){studentId=v;}
    public String getStudentName(){return studentName;} public void setStudentName(String v){studentName=v;}
    public Long getBookId(){return bookId;} public void setBookId(Long v){bookId=v;}
    public String getBookTitle(){return bookTitle;} public void setBookTitle(String v){bookTitle=v;}
    public LocalDate getIssueDate(){return issueDate;} public void setIssueDate(LocalDate v){issueDate=v;}
    public LocalDate getDueDate(){return dueDate;} public void setDueDate(LocalDate v){dueDate=v;}
    public LocalDate getReturnDate(){return returnDate;} public void setReturnDate(LocalDate v){returnDate=v;}
    public double getFine(){return fine;} public void setFine(double v){fine=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;}
}
