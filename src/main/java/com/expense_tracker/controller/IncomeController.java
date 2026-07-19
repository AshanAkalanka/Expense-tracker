package com.expense_tracker.controller;

import com.expense_tracker.model.Income;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.IncomeRepository;
import com.expense_tracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incomes")
public class IncomeController {

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public List<Income> getIncomes(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return incomeRepository.findByUserOrderByDateDesc(user);
    }

    @PostMapping
    public Income addIncome(@RequestBody Income income, Authentication authentication) {
        User user = getCurrentUser(authentication);
        income.setUser(user);
        return incomeRepository.save(income);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Income> updateIncome(
            @PathVariable Long id,
            @RequestBody Income incomeDetails,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        Income income = incomeRepository.findByIdAndUser(id, user)
                .orElse(null);
        if (income == null) return ResponseEntity.notFound().build();

        income.setDescription(incomeDetails.getDescription());
        income.setAmount(incomeDetails.getAmount());
        income.setDate(incomeDetails.getDate());
        income.setSource(incomeDetails.getSource());
        return ResponseEntity.ok(incomeRepository.save(income));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteIncome(@PathVariable Long id, Authentication authentication) {
        User user = getCurrentUser(authentication);
        Income income = incomeRepository.findByIdAndUser(id, user)
                .orElse(null);
        if (income == null) return ResponseEntity.notFound().build();
        incomeRepository.delete(income);
        return ResponseEntity.ok().build();
    }
}
