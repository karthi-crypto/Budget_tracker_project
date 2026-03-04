package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Budget;
import com.examly.springapp.repository.BudgetRepository;

import java.util.List;
import java.util.Optional;

@Service
public class BudgetService {
    @Autowired
    private BudgetRepository budgetRepository;

    public List<Budget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    public Optional<Budget> getBudgetById(Long id) {
        return budgetRepository.findById(id);
    }

    public Budget createBudget(Budget budget) {
        return budgetRepository.save(budget);
    }

    public String updateBudget(Long id, Budget budgetDetails) {
        if(budgetRepository.existsById(id)) {
            budgetDetails.setId(id);
            budgetRepository.save(budgetDetails);
            return "Budget updated successfully";
        }
        return "Budget not found";
    }

    public String deleteBudget(Long id) {
        if(budgetRepository.existsById(id)) {
            budgetRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Budget not found";
    }
}