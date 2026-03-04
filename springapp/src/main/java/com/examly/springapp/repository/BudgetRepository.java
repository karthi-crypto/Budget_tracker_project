package com.examly.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.examly.springapp.model.Budget;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
}