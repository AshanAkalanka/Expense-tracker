package com.expense_tracker.repository;

import com.expense_tracker.model.BillReminder;
import com.expense_tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BillReminderRepository extends JpaRepository<BillReminder, Long> {
    List<BillReminder> findByUser(User user);
}
