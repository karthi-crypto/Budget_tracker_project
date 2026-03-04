package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Goal;
import com.examly.springapp.repository.GoalRepository;

import java.util.List;
import java.util.Optional;

@Service
public class GoalService {
    @Autowired
    private GoalRepository goalRepository;

    public List<Goal> getAllGoals() {
        return goalRepository.findAll();
    }

    public Optional<Goal> getGoalById(Long id) {
        return goalRepository.findById(id);
    }

    public Goal createGoal(Goal goal) {
        return goalRepository.save(goal);
    }

    public String updateGoal(Long id, Goal goalDetails) {
        if(goalRepository.existsById(id)) {
            goalDetails.setId(id);
            goalRepository.save(goalDetails);
            return "Goal updated successfully";
        }
        return "Goal not found";
    }

    public String deleteGoal(Long id) {
        if(goalRepository.existsById(id)) {
            goalRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Goal not found";
    }
}