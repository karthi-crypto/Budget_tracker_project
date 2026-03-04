package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.BudgetAllocation;
import com.examly.springapp.repository.BudgetAllocationRepository;

import java.util.List;
import java.util.Optional;

@Service
public class BudgetAllocationService {
    @Autowired
    private BudgetAllocationRepository budgetAllocationRepository;

    public List<BudgetAllocation> getAllBudgetAllocations() {
        return budgetAllocationRepository.findAll();
    }

    public Optional<BudgetAllocation> getBudgetAllocationById(Long id) {
        return budgetAllocationRepository.findById(id);
    }

    public BudgetAllocation createBudgetAllocation(BudgetAllocation budgetAllocation) {
        return budgetAllocationRepository.save(budgetAllocation);
    }

    public String updateBudgetAllocation(Long id, BudgetAllocation budgetAllocationDetails) {
        if(budgetAllocationRepository.existsById(id)) {
            budgetAllocationDetails.setId(id);
            budgetAllocationRepository.save(budgetAllocationDetails);
            return "Budget allocation updated successfully";
        }
        return "Budget allocation not found";
    }

    public String deleteBudgetAllocation(Long id) {
        if(budgetAllocationRepository.existsById(id)) {
            budgetAllocationRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Budget allocation not found";
    }
}