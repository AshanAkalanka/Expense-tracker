package com.expense_tracker.controller;

import com.expense_tracker.model.Expense;
import com.expense_tracker.model.User;
import java.time.LocalDate;
import com.expense_tracker.repository.ExpenseRepository;
import com.expense_tracker.repository.UserRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayOutputStream;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/pdf")
    public ResponseEntity<byte[]> generatePdf(@RequestParam String period, Authentication authentication) {
        User user = getCurrentUser(authentication);
        List<Expense> expenses = getExpensesForPeriod(user, period); 

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
        Document document = new Document(pdf);

        document.add(new Paragraph("Expenses Report - " + period));
        Table table = new Table(4); // Columns: Date, Amount, Category, Description
        // Add headers
        table.addCell("Date");
        table.addCell("Amount");
        table.addCell("Category");
        table.addCell("Description");

        for (Expense exp : expenses) {
            table.addCell(exp.getDate().toString());
            table.addCell(exp.getAmount().toString());
            table.addCell(exp.getCategory());
            table.addCell(exp.getDescription());
        }
        document.add(table);

        // Add totals, etc.
        double total = expenses.stream().mapToDouble(Expense::getAmount).sum();
        document.add(new Paragraph("Total: " + total));

        document.close();

        byte[] bytes = baos.toByteArray();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    private List<Expense> getExpensesForPeriod(User user, String period) {
        LocalDate end = LocalDate.now();
        LocalDate start;

        switch (period.toLowerCase()) {
            case "daily":
                start = end;
                break;
            case "weekly":
                start = end.minusDays(7);
                break;
            case "monthly":
                start = end.minusMonths(1);
                break;
            default:
                throw new IllegalArgumentException("Invalid period: " + period);
        }

        return expenseRepository.findByUserAndDateBetween(user, start, end);
    }
}
