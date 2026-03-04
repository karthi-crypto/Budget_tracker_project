package com.examly.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.examly.springapp.model.Session;

public interface SessionRepository extends JpaRepository<Session, Long> {
}