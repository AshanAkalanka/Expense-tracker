package com.expense_tracker.repository;

import com.expense_tracker.model.Budget;
import com.expense_tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserAndMonth(User user, String month);
    List<Budget> findByUser(User user);
}
