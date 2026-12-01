package com.example.librarymanagementsystem;

import com.example.librarymanagementsystem.controller.IssueController;
import com.example.librarymanagementsystem.entity.Book;
import com.example.librarymanagementsystem.entity.Issue;
import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.BookRepository;
import com.example.librarymanagementsystem.repository.IssueRepository;
import com.example.librarymanagementsystem.repository.ReturnRecordRepository;
import com.example.librarymanagementsystem.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class IssueControllerTest {

    private final IssueRepository issues = mock(IssueRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final BookRepository books = mock(BookRepository.class);
    private final ReturnRecordRepository returns = mock(ReturnRecordRepository.class);
    private final IssueController controller =
            new IssueController(issues, students, books, returns);

    @Test
    void issuingBookDecrementsInventoryAndUpdatesStudentCount() {
        Student student = new Student();
        student.setStudentId("STU-1");
        student.setName("Asha");

        Book book = new Book("Java", "Author", "Programming", "ISBN-1", 1, true);
        book.setId(11L);

        when(students.findByStudentId("STU-1")).thenReturn(Optional.of(student));
        when(books.findById(11L)).thenReturn(Optional.of(book));
        when(issues.save(any(Issue.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Issue request = new Issue();
        request.setStudentId("STU-1");
        request.setBookId(11L);
        request.setIssueDate(LocalDate.now());
        request.setDueDate(LocalDate.now().plusDays(7));

        Issue saved = controller.add(request);

        assertEquals("Asha", saved.getStudentName());
        assertEquals("Java", saved.getBookTitle());
        assertEquals("Issued", saved.getStatus());
        assertEquals(0, book.getQuantity());
        assertFalse(book.isAvailable());
        assertEquals(1, student.getBooksIssued());
        verify(students).save(student);
        verify(books).save(book);
    }

    @Test
    void unavailableBookIsRejectedWithoutSavingIssue() {
        Student student = new Student();
        student.setStudentId("STU-1");
        Book book = new Book("Java", "Author", "Programming", "ISBN-1", 0, false);

        when(students.findByStudentId("STU-1")).thenReturn(Optional.of(student));
        when(books.findById(11L)).thenReturn(Optional.of(book));

        Issue request = new Issue();
        request.setStudentId("STU-1");
        request.setBookId(11L);
        request.setIssueDate(LocalDate.now());
        request.setDueDate(LocalDate.now().plusDays(7));

        assertThrows(ResponseStatusException.class, () -> controller.add(request));
        verify(issues, never()).save(any(Issue.class));
        verify(students, never()).save(any(Student.class));
        verify(books, never()).save(any(Book.class));
    }

    @Test
    void returnedIssueCannotBeReturnedTwice() {
        Issue returnedIssue = new Issue();
        returnedIssue.setIssueCode("ISS-1");
        returnedIssue.setStatus("Returned");
        returnedIssue.setReturnDate(LocalDate.now());
        when(issues.findByIssueCode("ISS-1")).thenReturn(Optional.of(returnedIssue));

        assertThrows(
                ResponseStatusException.class,
                () -> controller.returnBook("ISS-1", new IssueController.ReturnRequest())
        );
        verify(issues, never()).save(any(Issue.class));
        verifyNoInteractions(returns);
    }
}
