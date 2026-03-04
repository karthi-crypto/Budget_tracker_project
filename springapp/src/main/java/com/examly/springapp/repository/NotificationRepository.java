package com.examly.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.examly.springapp.model.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
}