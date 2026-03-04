package com.examly.springapp.controller;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.examly.springapp.model.AuditLog;
import com.examly.springapp.service.AuditLogService;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditLogController {
    @Autowired
    private AuditLogService auditLogService;

    @GetMapping
    public List<AuditLog> getAllAuditLogs() {
        return auditLogService.getAllAuditLogs();
    }

    @GetMapping("/{id}")
    public Optional<AuditLog> getAuditLogById(@PathVariable Long id) {
        return auditLogService.getAuditLogById(id);
    }

    @PostMapping
    public AuditLog createAuditLog(@RequestBody AuditLog auditLog) {
        return auditLogService.createAuditLog(auditLog);
    }

    @PutMapping("/{id}")
    public String updateAuditLog(@PathVariable Long id, @RequestBody AuditLog auditLogDetails) {
        return auditLogService.updateAuditLog(id, auditLogDetails);
    }

    @DeleteMapping("/{id}")
    public String deleteAuditLog(@PathVariable Long id) {
        return auditLogService.deleteAuditLog(id);
    }
}