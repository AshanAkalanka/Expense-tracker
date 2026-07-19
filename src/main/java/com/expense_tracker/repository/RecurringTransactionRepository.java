package com.expense_tracker.repository;

import com.expense_tracker.model.RecurringTransaction;
import com.expense_tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecurringTransactionRepository extends JpaRepository<RecurringTransaction, Long> {
    List<RecurringTransaction> findByUserAndActiveTrue(User user);
    List<RecurringTransaction> findByUser(User user);
}
