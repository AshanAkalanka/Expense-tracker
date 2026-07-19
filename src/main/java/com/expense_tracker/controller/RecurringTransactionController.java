package com.expense_tracker.controller;

import com.expense_tracker.model.Expense;
import com.expense_tracker.model.Income;
import com.expense_tracker.model.RecurringTransaction;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.ExpenseRepository;
import com.expense_tracker.repository.IncomeRepository;
import com.expense_tracker.repository.RecurringTransactionRepository;
import com.expense_tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/recurring")
@RequiredArgsConstructor
public class RecurringTransactionController {

    private final RecurringTransactionRepository recurringRepo;
    private final ExpenseRepository expenseRepository;
    private final IncomeRepository incomeRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String username = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUsername();
        return userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RecurringTransaction>> getRecurring() {
        return ResponseEntity.ok(recurringRepo.findByUserAndActiveTrue(getCurrentUser()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RecurringTransaction> createRecurring(@RequestBody RecurringTransaction tx) {
        tx.setUser(getCurrentUser());
        tx.setActive(true);
        if (tx.getNextDueDate() == null) tx.setNextDueDate(LocalDate.now());
        return ResponseEntity.ok(recurringRepo.save(tx));
    }

    @PostMapping("/{id}/execute")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> executeNow(@PathVariable Long id) {
        RecurringTransaction tx = recurringRepo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        if (!tx.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();

        if ("expense".equalsIgnoreCase(tx.getType())) {
            Expense e = new Expense();
            e.setUser(tx.getUser()); e.setDescription(tx.getDescription());
            e.setAmount(tx.getAmount()); e.setCategory(tx.getCategory());
            e.setDate(LocalDate.now()); e.setNotes("Auto-logged from recurring");
            expenseRepository.save(e);
        } else {
            Income i = new Income();
            i.setUser(tx.getUser()); i.setDescription(tx.getDescription());
            i.setAmount(tx.getAmount()); i.setSource(tx.getSource());
            i.setDate(LocalDate.now());
            incomeRepository.save(i);
        }

        // Advance nextDueDate
        LocalDate next = tx.getNextDueDate();
        switch (tx.getFrequency().toUpperCase()) {
            case "DAILY" -> next = next.plusDays(1);
            case "WEEKLY" -> next = next.plusWeeks(1);
            default -> next = next.plusMonths(1);
        }
        tx.setNextDueDate(next);
        recurringRepo.save(tx);

        Map<String, String> res = new HashMap<>();
        res.put("message", "Transaction logged and next due date updated");
        return ResponseEntity.ok(res);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> deleteRecurring(@PathVariable Long id) {
        RecurringTransaction tx = recurringRepo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        if (!tx.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        tx.setActive(false);
        recurringRepo.save(tx);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Recurring rule deactivated");
        return ResponseEntity.ok(res);
    }
}
