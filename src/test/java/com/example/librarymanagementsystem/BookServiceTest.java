package com.example.librarymanagementsystem;

import com.example.librarymanagementsystem.entity.Book;
import com.example.librarymanagementsystem.repository.BookRepository;
import com.example.librarymanagementsystem.service.BookService;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class BookServiceTest {

    @Test
    void updateBookPersistsIsbnAndQuantity() {
        BookRepository repository = mock(BookRepository.class);
        BookService service = new BookService(repository);
        Book existing = new Book("Old title", "Old author", "Old category", "OLD-ISBN", 2, true);
        existing.setId(7L);
        when(repository.findById(7L)).thenReturn(Optional.of(existing));
        when(repository.save(existing)).thenReturn(existing);

        Book update = new Book("New title", "New author", "Science", "NEW-ISBN", 4, true);
        service.updateBook(7L, update);

        assertEquals("NEW-ISBN", existing.getIsbn());
        assertEquals(4, existing.getQuantity());
        verify(repository).save(existing);
    }

    @Test
    void addBookRejectsInvalidQuantity() {
        BookRepository repository = mock(BookRepository.class);
        BookService service = new BookService(repository);

        Book invalid = new Book("Java", "Author", "Programming", "ISBN-1", 0, true);

        assertThrows(ResponseStatusException.class, () -> service.addBook(invalid));
        verify(repository, never()).save(any(Book.class));
    }
}
