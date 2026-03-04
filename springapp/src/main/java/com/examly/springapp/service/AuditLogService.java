package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.AuditLog;
import com.examly.springapp.repository.AuditLogRepository;

import java.util.List;
import java.util.Optional;

@Service
public class AuditLogService {
    @Autowired
    private AuditLogRepository auditLogRepository;

    public List<AuditLog> getAllAuditLogs() {
        return auditLogRepository.findAll();
    }

    public Optional<AuditLog> getAuditLogById(Long id) {
        return auditLogRepository.findById(id);
    }

    public AuditLog createAuditLog(AuditLog auditLog) {
        return auditLogRepository.save(auditLog);
    }

    public String updateAuditLog(Long id, AuditLog auditLogDetails) {
        if(auditLogRepository.existsById(id)) {
            auditLogDetails.setId(id);
            auditLogRepository.save(auditLogDetails);
            return "Audit log updated successfully";
        }
        return "Audit log not found";
    }

    public String deleteAuditLog(Long id) {
        if(auditLogRepository.existsById(id)) {
            auditLogRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Audit log not found";
    }
}