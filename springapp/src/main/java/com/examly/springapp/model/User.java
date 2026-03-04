package com.examly.springapp.model;

import java.time.LocalDateTime;
import javax.persistence.*;
import lombok.Data;

@Entity
@Table(name = "users")
@Data
public class User {
    
    public enum Role {
        PRIMARY_USER, FAMILY_MEMBER, FINANCIAL_ADVISOR, DEPENDENT_USER
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    private String firstName;
    private String lastName;
    
    @Column(unique = true)
    private String email;

    @Enumerated(EnumType.STRING)
    private Role role = Role.PRIMARY_USER;

    private boolean active = true;
    private LocalDateTime createdDate;
    private LocalDateTime lastLoginDate;
}