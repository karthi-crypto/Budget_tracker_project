package com.examly.springapp.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import javax.persistence.*;
import lombok.Data;

@Entity
@Table(name = "goals")
@Data
public class Goal {
    
    public enum GoalStatus {
        ACTIVE, COMPLETED, PAUSED, CANCELLED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String goalName;

    private String description;
    private double targetAmount;
    private double currentAmount = 0.0;
    private LocalDate targetDate;
    private LocalDate deadline; // alias used by frontend
    private Long userId;
    
    @Enumerated(EnumType.STRING)
    private GoalStatus status = GoalStatus.ACTIVE;
    
    private LocalDateTime createdDate;
}