package com.expense_tracker.controller;

import com.expense_tracker.model.SavingsGoal;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.SavingsGoalRepository;
import com.expense_tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/savings-goals")
@RequiredArgsConstructor
public class SavingsGoalController {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String username = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUsername();
        return userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<SavingsGoal>> getGoals() {
        return ResponseEntity.ok(savingsGoalRepository.findByUser(getCurrentUser()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SavingsGoal> createGoal(@RequestBody SavingsGoal goal) {
        goal.setUser(getCurrentUser());
        if (goal.getSavedAmount() == null) goal.setSavedAmount(0.0);
        return ResponseEntity.ok(savingsGoalRepository.save(goal));
    }

    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SavingsGoal> updateGoal(@PathVariable Long id, @RequestBody SavingsGoal updated) {
        SavingsGoal goal = savingsGoalRepository.findById(id).orElseThrow(() -> new RuntimeException("Goal not found"));
        if (!goal.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        if (updated.getName() != null) goal.setName(updated.getName());
        if (updated.getIcon() != null) goal.setIcon(updated.getIcon());
        if (updated.getTargetAmount() != null) goal.setTargetAmount(updated.getTargetAmount());
        if (updated.getSavedAmount() != null) goal.setSavedAmount(updated.getSavedAmount());
        if (updated.getDeadline() != null) goal.setDeadline(updated.getDeadline());
        return ResponseEntity.ok(savingsGoalRepository.save(goal));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> deleteGoal(@PathVariable Long id) {
        SavingsGoal goal = savingsGoalRepository.findById(id).orElseThrow(() -> new RuntimeException("Goal not found"));
        if (!goal.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        savingsGoalRepository.delete(goal);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Goal deleted");
        return ResponseEntity.ok(res);
    }
}
