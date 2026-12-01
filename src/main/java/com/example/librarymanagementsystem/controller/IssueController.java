package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.*;
import com.example.librarymanagementsystem.repository.*;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    private final IssueRepository issues;
    private final StudentRepository students;
    private final BookRepository books;
    private final ReturnRecordRepository returns;

    public IssueController(
            IssueRepository issues,
            StudentRepository students,
            BookRepository books,
            ReturnRecordRepository returns) {

        this.issues = issues;
        this.students = students;
        this.books = books;
        this.returns = returns;
    }

    // =========================
    // GET ALL ISSUES
    // =========================
    @GetMapping
    public List<Issue> all(HttpSession session) {
        if (SessionIdentity.isAdmin(session)) {
            return issues.findAll();
        }
        String studentId = SessionIdentity.currentStudent(session, students)
                .map(Student::getStudentId)
                .orElse(null);
        if (studentId == null) {
            return List.of();
        }
        return issues.findAll().stream()
                .filter(issue -> studentId.equalsIgnoreCase(issue.getStudentId()))
                .toList();
    }

    // =========================
    // ADD / ISSUE BOOK
    // =========================
    @PostMapping
    @Transactional
    public Issue add(@RequestBody Issue i) {

        if (i.getStudentId() == null || i.getStudentId().isBlank()
                || i.getBookId() == null
                || i.getIssueDate() == null
                || i.getDueDate() == null
                || i.getDueDate().isBefore(i.getIssueDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student, book, issue date and a valid due date are required."
            );
        }

        Student student = students.findByStudentId(i.getStudentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found."
                ));
        Book book = books.findById(i.getBookId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Book not found."
                ));
        if (book.getQuantity() < 1 || !book.isAvailable()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This book is not currently available."
            );
        }

        // Generate Issue Code if not provided
        if (i.getIssueCode() == null || i.getIssueCode().isBlank()) {
            i.setIssueCode("ISS-" + System.currentTimeMillis());
        }

        i.setStatus("Issued");
        i.setReturnDate(null);
        i.setFine(0);
        i.setStudentName(student.getName());
        i.setBookTitle(book.getTitle());
        Issue saved = issues.save(i);

        student.setBooksIssued(student.getBooksIssued() + 1);
        students.save(student);

        book.setQuantity(book.getQuantity() - 1);
        book.setAvailable(book.getQuantity() > 0);
        books.save(book);

        return saved;
    }

    // =========================
    // GET ISSUE BY ISSUE CODE
    // =========================
    @GetMapping("/{code}")
    public Issue byCode(@PathVariable String code, HttpSession session) {
        Issue issue = issues.findByIssueCode(code).orElse(null);
        if (issue != null
                && !SessionIdentity.ownsStudentId(session, issue.getStudentId(), students)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue record not found.");
        }
        return issue;
    }

    // =========================
    // RETURN BOOK
    // =========================
    @PutMapping("/{code}/return")
    @Transactional
    public Issue returnBook(
            @PathVariable String code,
            @RequestBody ReturnRequest req) {

        // Find issue
        Issue i = issues.findByIssueCode(code)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Issue record not found."
                ));

        if (!"Issued".equalsIgnoreCase(i.getStatus()) || i.getReturnDate() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This book has already been returned."
            );
        }

        // Return date
        LocalDate rd = req != null && req.getReturnDate() != null
                ? req.getReturnDate()
                : LocalDate.now();
        if (i.getIssueDate() != null && rd.isBefore(i.getIssueDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Return date cannot be before the issue date."
            );
        }

        // Calculate fine: ₹10 per late day
        double fine = Math.max(
                0,
                ChronoUnit.DAYS.between(i.getDueDate(), rd)
        ) * 10.0;

        // Update issue
        i.setReturnDate(rd);
        i.setFine(fine);
        i.setStatus("Returned");

        Issue saved = issues.save(i);

        // =========================
        // SAVE RETURN RECORD
        // =========================
        ReturnRecord rr = new ReturnRecord();

        // IMPORTANT:
        // Database return_records table requires issue_id
        rr.setIssueId(i.getId());

        rr.setIssueCode(i.getIssueCode());
        rr.setStudentId(i.getStudentId());
        rr.setBookId(i.getBookId());
        rr.setReturnDate(rd);
        rr.setFine(fine);

        returns.save(rr);

        // =========================
        // UPDATE STUDENT
        // =========================
        students.findByStudentId(i.getStudentId()).ifPresent(s -> {
            s.setBooksIssued(Math.max(0, s.getBooksIssued() - 1));
            students.save(s);
        });

        // =========================
        // UPDATE BOOK
        // =========================
        if (i.getBookId() != null) {

            books.findById(i.getBookId()).ifPresent(b -> {

                b.setQuantity(b.getQuantity() + 1);

                b.setAvailable(true);

                books.save(b);
            });
        }

        return saved;
    }

    // =========================
    // RETURN REQUEST CLASS
    // =========================
    public static class ReturnRequest {

        public LocalDate returnDate;

        public LocalDate getReturnDate() {
            return returnDate;
        }

        public void setReturnDate(LocalDate returnDate) {
            this.returnDate = returnDate;
        }
    }
}