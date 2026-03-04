package com.examly.springapp.controller;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.examly.springapp.model.BudgetAllocation;
import com.examly.springapp.service.BudgetAllocationService;

@RestController
@RequestMapping("/api/budget-allocations")
public class BudgetAllocationsController {
    @Autowired
    private BudgetAllocationService budgetAllocationService;

    @GetMapping
    public List<BudgetAllocation> getAllBudgetAllocations() {
        return budgetAllocationService.getAllBudgetAllocations();
    }

    @GetMapping("/{id}")
    public Optional<BudgetAllocation> getBudgetAllocationById(@PathVariable Long id) {
        return budgetAllocationService.getBudgetAllocationById(id);
    }

    @PostMapping
    public BudgetAllocation createBudgetAllocation(@RequestBody BudgetAllocation budgetAllocation) {
        return budgetAllocationService.createBudgetAllocation(budgetAllocation);
    }

    @PutMapping("/{id}")
    public String updateBudgetAllocation(@PathVariable Long id, @RequestBody BudgetAllocation budgetAllocationDetails) {
        return budgetAllocationService.updateBudgetAllocation(id, budgetAllocationDetails);
    }

    @DeleteMapping("/{id}")
    public String deleteBudgetAllocation(@PathVariable Long id) {
        return budgetAllocationService.deleteBudgetAllocation(id);
    }
}