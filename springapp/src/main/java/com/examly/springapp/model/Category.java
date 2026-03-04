package com.examly.springapp.model;

import java.time.LocalDateTime;
import javax.persistence.*;
import lombok.Data;

@Entity
@Table(name = "categories")
@Data
public class Category {
    
    public enum CategoryType {
        INCOME, EXPENSE
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String categoryName;

    @Enumerated(EnumType.STRING)
    private CategoryType categoryType;

    private Double budgetLimit;
    private String description;
    private Long userId;
    private LocalDateTime createdDate;
}