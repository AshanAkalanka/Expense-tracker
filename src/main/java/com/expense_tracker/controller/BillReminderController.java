package com.expense_tracker.controller;

import com.expense_tracker.model.BillReminder;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.BillReminderRepository;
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
@RequestMapping("/api/bills")
@RequiredArgsConstructor
public class BillReminderController {

    private final BillReminderRepository billReminderRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String username = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUsername();
        return userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<BillReminder>> getBills() {
        return ResponseEntity.ok(billReminderRepository.findByUser(getCurrentUser()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BillReminder> createBill(@RequestBody BillReminder bill) {
        bill.setUser(getCurrentUser());
        bill.setPaid(false);
        return ResponseEntity.ok(billReminderRepository.save(bill));
    }

    @PutMapping("/{id}/pay")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BillReminder> markPaid(@PathVariable Long id) {
        BillReminder bill = billReminderRepository.findById(id).orElseThrow(() -> new RuntimeException("Bill not found"));
        if (!bill.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        bill.setPaid(true);
        bill.setPaidDate(LocalDate.now());
        return ResponseEntity.ok(billReminderRepository.save(bill));
    }

    @PutMapping("/{id}/unpay")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BillReminder> markUnpaid(@PathVariable Long id) {
        BillReminder bill = billReminderRepository.findById(id).orElseThrow(() -> new RuntimeException("Bill not found"));
        if (!bill.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        bill.setPaid(false);
        bill.setPaidDate(null);
        return ResponseEntity.ok(billReminderRepository.save(bill));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> deleteBill(@PathVariable Long id) {
        BillReminder bill = billReminderRepository.findById(id).orElseThrow(() -> new RuntimeException("Bill not found"));
        if (!bill.getUser().getId().equals(getCurrentUser().getId()))
            return ResponseEntity.status(403).build();
        billReminderRepository.delete(bill);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Bill deleted");
        return ResponseEntity.ok(res);
    }
}
