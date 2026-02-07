package com.expense_tracker.services;

import com.expense_tracker.model.Expense;
import com.expense_tracker.model.User;
import com.expense_tracker.repository.ExpenseRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.UnitValue;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.List;

@Service
public class PdfService {

    @Autowired
    private ExpenseRepository expenseRepository;

    public ByteArrayInputStream generatePdf(User user, String period) {
        LocalDate end = LocalDate.now();
        LocalDate start;
        switch (period) {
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
                throw new IllegalArgumentException("Invalid period");
        }

        List<Expense> expenses = expenseRepository.findByUserAndDateBetween(user, start, end);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfDocument pdf = new PdfDocument(new PdfWriter(out));
        Document document = new Document(pdf);

        document.add(new Paragraph("Expenses Report - " + period));
        document.add(new Paragraph(" "));

        Table table = new Table(UnitValue.createPercentArray(new float[]{3, 2, 2}));
        table.addHeaderCell("Description");
        table.addHeaderCell("Amount");
        table.addHeaderCell("Date");

        for (Expense expense : expenses) {
            table.addCell(expense.getDescription() != null ? expense.getDescription() : "");
            table.addCell(expense.getAmount() != null ? String.valueOf(expense.getAmount()) : "0.0");
            table.addCell(expense.getDate() != null ? expense.getDate().toString() : "");
        }

        document.add(table);
        document.close();

        return new ByteArrayInputStream(out.toByteArray());
    }
}
