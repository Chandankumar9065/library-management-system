package com.example.librarymanagementsystem.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.librarymanagementsystem.entity.Book;
import com.example.librarymanagementsystem.repository.BookRepository;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Book getBookById(Long id) {
        return bookRepository.findById(id).orElse(null);
    }

    public Book addBook(Book book) {
        if (book.getTitle() == null || book.getTitle().isBlank()
                || book.getAuthor() == null || book.getAuthor().isBlank()
                || book.getIsbn() == null || book.getIsbn().isBlank()
                || book.getQuantity() < 1) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Title, author, ISBN and a positive quantity are required."
            );
        }
        book.setAvailable(true);
        return bookRepository.save(book);
    }

    public Book updateBook(Long id, Book book) {
        if (book.getTitle() == null || book.getTitle().isBlank()
                || book.getAuthor() == null || book.getAuthor().isBlank()
                || book.getIsbn() == null || book.getIsbn().isBlank()
                || book.getQuantity() < 0) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Title, author, ISBN and a non-negative quantity are required."
            );
        }

        Book existingBook = bookRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Book not found."));

        existingBook.setTitle(book.getTitle());
        existingBook.setAuthor(book.getAuthor());
        existingBook.setCategory(book.getCategory());
        existingBook.setIsbn(book.getIsbn());
        existingBook.setQuantity(book.getQuantity());
        existingBook.setAvailable(book.getQuantity() > 0 && book.isAvailable());

        return bookRepository.save(existingBook);
    }

    public void deleteBook(Long id) {
        bookRepository.deleteById(id);
    }
}