package com.expense_tracker.controller;

import com.expense_tracker.model.Expense;
import com.expense_tracker.services.PdfService;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.ExpenseRepository;
import com.expense_tracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PdfService pdfService;

    private User getCurrentUser(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public List<Expense> getExpenses(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return expenseRepository.findByUser(user);
    }

    @PostMapping
    public Expense addExpense(@RequestBody Expense expense, Authentication authentication) {
        User user = getCurrentUser(authentication);
        expense.setUser(user);
        return expenseRepository.save(expense);
    }

    // Add PUT for update, DELETE for remove
    @PutMapping("/{id}")
    public ResponseEntity<Expense> updateExpense(@PathVariable Long id, @RequestBody Expense expenseDetails, Authentication authentication) {
        User user = getCurrentUser(authentication);
        Expense expense = expenseRepository.findById(id).orElseThrow();
        if (!expense.getUser().equals(user)) return ResponseEntity.badRequest().build();
        expense.setDescription(expenseDetails.getDescription());
        expense.setAmount(expenseDetails.getAmount());
        expense.setDate(expenseDetails.getDate());
        expense.setCategory(expenseDetails.getCategory());
        return ResponseEntity.ok(expenseRepository.save(expense));
    }

    @GetMapping("/pdf/{period}")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable String period, Authentication authentication) {
        User user = getCurrentUser(authentication);
        ByteArrayInputStream bis = pdfService.generatePdf(user, period);
        byte[] contents = bis.readAllBytes();

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "inline; filename=expenses_" + period + ".pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(contents);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long id, Authentication authentication) {
        User user = getCurrentUser(authentication);
        Expense expense = expenseRepository.findById(id).orElseThrow();
        if (!expense.getUser().equals(user)) return ResponseEntity.badRequest().build();
        expenseRepository.delete(expense);
        return ResponseEntity.ok().build();
    }
}