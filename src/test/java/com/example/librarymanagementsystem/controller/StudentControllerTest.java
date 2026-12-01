package com.example.librarymanagementsystem.controller;

import com.example.librarymanagementsystem.entity.Student;
import com.example.librarymanagementsystem.repository.StudentRepository;
import com.example.librarymanagementsystem.security.SessionIdentity;
import jakarta.servlet.http.HttpSession;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class StudentControllerTest {

    private final StudentRepository students = mock(StudentRepository.class);
    private final StudentController controller = new StudentController(students);

    @Test
    void studentListContainsOnlyTheAuthenticatedStudent() {
        Student ownStudent = student(1L, "self@example.com");
        when(students.findByEmailIgnoreCase("self@example.com"))
                .thenReturn(Optional.of(ownStudent));

        assertEquals(List.of(ownStudent), controller.all(studentSession("self@example.com")));
        verify(students, never()).findAll();
    }

    @Test
    void studentCannotFetchAnotherStudentsRecordById() {
        Student ownStudent = student(1L, "self@example.com");
        Student anotherStudent = student(2L, "other@example.com");
        when(students.findById(2L)).thenReturn(Optional.of(anotherStudent));
        when(students.findByEmailIgnoreCase("self@example.com"))
                .thenReturn(Optional.of(ownStudent));

        assertThrows(
                ResponseStatusException.class,
                () -> controller.one(2L, studentSession("self@example.com"))
        );
    }

    private HttpSession studentSession(String username) {
        HttpSession session = new MockHttpServletRequest().getSession();
        session.setAttribute(SessionIdentity.USERNAME_ATTRIBUTE, username);
        session.setAttribute(SessionIdentity.ROLE_ATTRIBUTE, "student");
        return session;
    }

    private Student student(Long id, String email) {
        Student student = new Student();
        student.setId(id);
        student.setEmail(email);
        student.setStudentId("STU" + id);
        return student;
    }
}
