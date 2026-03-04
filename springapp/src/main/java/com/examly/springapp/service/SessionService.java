package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Session;
import com.examly.springapp.repository.SessionRepository;

import java.util.List;
import java.util.Optional;

@Service
public class SessionService {
    @Autowired
    private SessionRepository sessionRepository;

    public List<Session> getAllSessions() {
        return sessionRepository.findAll();
    }

    public Optional<Session> getSessionById(Long id) {
        return sessionRepository.findById(id);
    }

    public Session createSession(Session session) {
        return sessionRepository.save(session);
    }

    public String updateSession(Long id, Session sessionDetails) {
        if(sessionRepository.existsById(id)) {
            sessionDetails.setId(id);
            sessionRepository.save(sessionDetails);
            return "Session updated successfully";
        }
        return "Session not found";
    }

    public String deleteSession(Long id) {
        if(sessionRepository.existsById(id)) {
            sessionRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Session not found";
    }
}