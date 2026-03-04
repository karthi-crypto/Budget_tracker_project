package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Notification;
import com.examly.springapp.repository.NotificationRepository;

import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {
    @Autowired
    private NotificationRepository notificationRepository;

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    public Optional<Notification> getNotificationById(Long id) {
        return notificationRepository.findById(id);
    }

    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    public String updateNotification(Long id, Notification notificationDetails) {
        if(notificationRepository.existsById(id)) {
            notificationDetails.setId(id);
            notificationRepository.save(notificationDetails);
            return "Notification updated successfully";
        }
        return "Notification not found";
    }

    public String deleteNotification(Long id) {
        if(notificationRepository.existsById(id)) {
            notificationRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Notification not found";
    }
}