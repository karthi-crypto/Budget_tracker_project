package com.examly.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.examly.springapp.model.Goal;

public interface GoalRepository extends JpaRepository<Goal, Long> {
}