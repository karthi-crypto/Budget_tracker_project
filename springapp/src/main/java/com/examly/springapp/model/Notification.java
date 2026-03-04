package com.examly.springapp.model;

import java.time.LocalDateTime;
import javax.persistence.*;
import lombok.Data;

@Entity
@Table(name = "notifications")
@Data
public class Notification {
    
    public enum NotificationType {
        BUDGET_ALERT, GOAL_REMINDER, TRANSACTION_ALERT, SYSTEM_MESSAGE
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String title;
    private String message;
    
    @Enumerated(EnumType.STRING)
    private NotificationType type;
    
    private boolean isRead = false;
    private LocalDateTime createdDate;
}