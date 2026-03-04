package com.examly.springapp.controller;

import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @GetMapping("/summary")
    public Map<String, Object> getDashboardSummary() {
        Map<String, Object> summary = new HashMap<>();
        summary.put("balanceFormatted", "$2,500.00");
        summary.put("monthlySpendingFormatted", "$1,200.00");
        summary.put("activeBudgets", 3);
        summary.put("savingsProgress", "65%");
        return summary;
    }
}