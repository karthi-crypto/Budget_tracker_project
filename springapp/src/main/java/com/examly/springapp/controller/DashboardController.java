package com.examly.springapp.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.examly.springapp.model.Transaction;
import com.examly.springapp.model.Budget;
import com.examly.springapp.model.Account;
import com.examly.springapp.repository.TransactionRepository;
import com.examly.springapp.repository.BudgetRepository;
import com.examly.springapp.repository.AccountRepository;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private AccountRepository accountRepository;

    @GetMapping("/summary")
    public Map<String, Object> getDashboardSummary() {
        Map<String, Object> summary = new HashMap<>();

        List<Transaction> allTransactions = transactionRepository.findAll();
        List<Account> accounts = accountRepository.findAll();
        List<Budget> budgets = budgetRepository.findAll();

        // Total balance across all accounts
        double totalBalance = accounts.stream().mapToDouble(Account::getBalance).sum();

        // Monthly spending (current month)
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        double monthlySpending = allTransactions.stream()
            .filter(t -> t.getTransactionType() == Transaction.TransactionType.EXPENSE)
            .filter(t -> t.getTransactionDate() != null && !t.getTransactionDate().isBefore(monthStart))
            .mapToDouble(Transaction::getAmount)
            .sum();

        double monthlyIncome = allTransactions.stream()
            .filter(t -> t.getTransactionType() == Transaction.TransactionType.INCOME)
            .filter(t -> t.getTransactionDate() != null && !t.getTransactionDate().isBefore(monthStart))
            .mapToDouble(Transaction::getAmount)
            .sum();

        // Total income and expenses all time
        double totalIncome = allTransactions.stream()
            .filter(t -> t.getTransactionType() == Transaction.TransactionType.INCOME)
            .mapToDouble(Transaction::getAmount).sum();
        double totalExpenses = allTransactions.stream()
            .filter(t -> t.getTransactionType() == Transaction.TransactionType.EXPENSE)
            .mapToDouble(Transaction::getAmount).sum();

        long activeBudgets = budgets.stream().filter(Budget::isActive).count();

        // Savings ratio
        double savingsRatio = monthlyIncome > 0 ? ((monthlyIncome - monthlySpending) / monthlyIncome) * 100 : 0;
        savingsRatio = Math.max(0, Math.min(100, savingsRatio));

        // Financial health score (0-100)
        double healthScore = calculateHealthScore(savingsRatio, monthlySpending, monthlyIncome, activeBudgets);

        // Monthly trend (last 6 months)
        List<Map<String, Object>> monthlyTrend = getMonthlyTrend(allTransactions);

        // Category breakdown
        List<Map<String, Object>> categoryBreakdown = getCategoryBreakdown(allTransactions);

        summary.put("totalBalance", totalBalance);
        summary.put("balanceFormatted", String.format("₹%.2f", totalBalance));
        summary.put("monthlySpending", monthlySpending);
        summary.put("monthlySpendingFormatted", String.format("₹%.2f", monthlySpending));
        summary.put("monthlyIncome", monthlyIncome);
        summary.put("monthlyIncomeFormatted", String.format("₹%.2f", monthlyIncome));
        summary.put("totalIncome", totalIncome);
        summary.put("totalExpenses", totalExpenses);
        summary.put("activeBudgets", activeBudgets);
        summary.put("savingsProgress", String.format("%.0f%%", savingsRatio));
        summary.put("savingsRatio", savingsRatio);
        summary.put("healthScore", (int) healthScore);
        summary.put("totalTransactions", allTransactions.size());
        summary.put("monthlyTrend", monthlyTrend);
        summary.put("categoryBreakdown", categoryBreakdown);

        return summary;
    }

    private double calculateHealthScore(double savingsRatio, double spending, double income, long activeBudgets) {
        double score = 50;
        if (savingsRatio >= 20) score += 20;
        else if (savingsRatio >= 10) score += 10;
        else if (savingsRatio < 0) score -= 20;

        if (activeBudgets > 0) score += 15;
        if (income > spending) score += 15;
        else if (spending > income * 1.2) score -= 15;

        return Math.max(0, Math.min(100, score));
    }

    private List<Map<String, Object>> getMonthlyTrend(List<Transaction> transactions) {
        Map<String, double[]> monthData = new LinkedHashMap<>();
        LocalDate now = LocalDate.now();

        for (int i = 5; i >= 0; i--) {
            LocalDate month = now.minusMonths(i);
            String key = month.format(DateTimeFormatter.ofPattern("MMM yyyy"));
            monthData.put(key, new double[]{0, 0});
        }

        for (Transaction t : transactions) {
            if (t.getTransactionDate() == null) continue;
            LocalDate d = t.getTransactionDate();
            if (d.isBefore(now.minusMonths(5).withDayOfMonth(1))) continue;
            String key = d.format(DateTimeFormatter.ofPattern("MMM yyyy"));
            if (monthData.containsKey(key)) {
                if (t.getTransactionType() == Transaction.TransactionType.INCOME)
                    monthData.get(key)[0] += t.getAmount();
                else if (t.getTransactionType() == Transaction.TransactionType.EXPENSE)
                    monthData.get(key)[1] += t.getAmount();
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, double[]> e : monthData.entrySet()) {
            Map<String, Object> m = new HashMap<>();
            m.put("month", e.getKey());
            m.put("income", e.getValue()[0]);
            m.put("expense", e.getValue()[1]);
            result.add(m);
        }
        return result;
    }

    private List<Map<String, Object>> getCategoryBreakdown(List<Transaction> transactions) {
        Map<Long, Double> catExpenses = new HashMap<>();
        for (Transaction t : transactions) {
            if (t.getTransactionType() == Transaction.TransactionType.EXPENSE && t.getCategoryId() != null) {
                catExpenses.merge(t.getCategoryId(), t.getAmount(), Double::sum);
            }
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<Long, Double> e : catExpenses.entrySet()) {
            Map<String, Object> m = new HashMap<>();
            m.put("categoryId", e.getKey());
            m.put("amount", e.getValue());
            result.add(m);
        }
        result.sort((a, b) -> Double.compare((Double) b.get("amount"), (Double) a.get("amount")));
        return result.stream().limit(6).collect(Collectors.toList());
    }
}
