package com.example.librarymanagementsystem.repository;
import com.example.librarymanagementsystem.entity.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface IssueRepository extends JpaRepository<Issue,Long>{ Optional<Issue> findByIssueCode(String issueCode); }
