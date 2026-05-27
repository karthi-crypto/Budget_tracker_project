package com.examly.springapp.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import javax.persistence.*;
import lombok.Data;

@Entity
@Table(name = "budgets")
@Data
public class Budget {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String budgetName;

    private Long categoryId;
    private Long userId;

    // Primary amount field used by frontend
    private double amount;
    // Legacy field kept for compatibility
    private double budgetAmount;
    private double spent = 0.0;
    private double spentAmount = 0.0;

    private String period = "MONTHLY";
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private boolean active = true;
    private LocalDateTime createdDate;
}