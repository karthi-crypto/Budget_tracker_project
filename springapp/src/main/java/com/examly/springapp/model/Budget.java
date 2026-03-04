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
    private double budgetAmount;
    private double spentAmount = 0.0;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private boolean active = true;
    private LocalDateTime createdDate;
}