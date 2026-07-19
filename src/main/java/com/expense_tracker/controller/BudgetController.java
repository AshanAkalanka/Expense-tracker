package com.expense_tracker.controller;

import com.expense_tracker.model.Budget;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.BudgetRepository;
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
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String username = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUsername();
        return userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Budget>> getBudgets() {
        return ResponseEntity.ok(budgetRepository.findByUser(getCurrentUser()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Budget> createOrUpdateBudget(@RequestBody Budget budget) {
        User user = getCurrentUser();
        // Check if budget already exists for this category+month, update it
        List<Budget> existing = budgetRepository.findByUserAndMonth(user, budget.getMonth());
        Budget toSave = existing.stream()
            .filter(b -> b.getCategory().equalsIgnoreCase(budget.getCategory()))
            .findFirst()
            .orElse(new Budget());
        toSave.setUser(user);
        toSave.setCategory(budget.getCategory());
        toSave.setMonthlyLimit(budget.getMonthlyLimit());
        toSave.setMonth(budget.getMonth());
        return ResponseEntity.ok(budgetRepository.save(toSave));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> deleteBudget(@PathVariable Long id) {
        Budget b = budgetRepository.findById(id).orElseThrow(() -> new RuntimeException("Budget not found"));
        if (!b.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        budgetRepository.delete(b);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Budget deleted");
        return ResponseEntity.ok(res);
    }
}
