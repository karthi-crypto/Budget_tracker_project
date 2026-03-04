package com.examly.springapp.model;

import java.time.LocalDateTime;
import javax.persistence.*;
import lombok.Data;

@Entity
@Table(name = "budget_allocations")
@Data
public class BudgetAllocation {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long budgetId;
    private Long categoryId;
    private double allocatedAmount;
    private double spentAmount = 0.0;
    private String description;
    private LocalDateTime createdDate;
}