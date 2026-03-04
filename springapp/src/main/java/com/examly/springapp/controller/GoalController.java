package com.examly.springapp.controller;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.examly.springapp.model.Goal;
import com.examly.springapp.service.GoalService;

@RestController
@RequestMapping("/api/goals")
public class GoalController {
    @Autowired
    private GoalService goalService;

    @GetMapping
    public List<Goal> getAllGoals() {
        return goalService.getAllGoals();
    }

    @GetMapping("/{id}")
    public Optional<Goal> getGoalById(@PathVariable Long id) {
        return goalService.getGoalById(id);
    }

    @PostMapping
    public Goal createGoal(@RequestBody Goal goal) {
        return goalService.createGoal(goal);
    }

    @PutMapping("/{id}")
    public String updateGoal(@PathVariable Long id, @RequestBody Goal goalDetails) {
        return goalService.updateGoal(id, goalDetails);
    }

    @DeleteMapping("/{id}")
    public String deleteGoal(@PathVariable Long id) {
        return goalService.deleteGoal(id);
    }
}