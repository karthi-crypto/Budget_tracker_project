package com.examly.springapp.configuration;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import com.examly.springapp.model.*;
import com.examly.springapp.repository.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private AccountRepository accountRepository;
    @Autowired private TransactionRepository transactionRepository;
    @Autowired private BudgetRepository budgetRepository;
    @Autowired private GoalRepository goalRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFirstName("Arjun");
            admin.setLastName("Sharma");
            admin.setEmail("arjun@smartbudget.in");
            admin.setRole(User.Role.PRIMARY_USER);
            admin.setActive(true);
            admin.setCreatedDate(LocalDateTime.now());
            userRepository.save(admin);

            User demo = new User();
            demo.setUsername("demo");
            demo.setPassword(passwordEncoder.encode("demo123"));
            demo.setFirstName("Priya");
            demo.setLastName("Patel");
            demo.setEmail("priya@smartbudget.in");
            demo.setRole(User.Role.PRIMARY_USER);
            demo.setActive(true);
            demo.setCreatedDate(LocalDateTime.now());
            userRepository.save(demo);
        }

        if (categoryRepository.count() == 0) {
            String[][] cats = {
                {"Food & Dining", "EXPENSE"},
                {"Transportation", "EXPENSE"},
                {"Shopping", "EXPENSE"},
                {"Entertainment", "EXPENSE"},
                {"Utilities & Bills", "EXPENSE"},
                {"Healthcare", "EXPENSE"},
                {"Education", "EXPENSE"},
                {"Travel", "EXPENSE"},
                {"Salary", "INCOME"},
                {"Freelance", "INCOME"},
                {"Investment Returns", "INCOME"},
                {"Other Income", "INCOME"}
            };
            for (String[] c : cats) {
                Category cat = new Category();
                cat.setCategoryName(c[0]);
                cat.setCategoryType(Category.CategoryType.valueOf(c[1]));
                categoryRepository.save(cat);
            }
        }

        if (accountRepository.count() == 0) {
            String[][] accs = {
                {"HDFC Savings", "SAVINGS", "85000"},
                {"SBI Checking", "CHECKING", "42500"},
                {"ICICI Credit Card", "CREDIT_CARD", "-12000"},
                {"Zerodha Investment", "INVESTMENT", "150000"},
                {"Cash Wallet", "CASH", "5000"}
            };
            for (String[] a : accs) {
                Account acc = new Account();
                acc.setAccountName(a[0]);
                acc.setAccountType(Account.AccountType.valueOf(a[1]));
                acc.setBalance(Double.parseDouble(a[2]));
                acc.setCurrency("INR");
                accountRepository.save(acc);
            }
        }

        if (transactionRepository.count() == 0) {
            List<Category> cats = categoryRepository.findAll();
            List<Account> accs = accountRepository.findAll();
            if (cats.isEmpty() || accs.isEmpty()) return;

            Long foodId = cats.stream().filter(c -> c.getCategoryName().contains("Food")).map(Category::getId).findFirst().orElse(1L);
            Long transportId = cats.stream().filter(c -> c.getCategoryName().contains("Transport")).map(Category::getId).findFirst().orElse(2L);
            Long shoppingId = cats.stream().filter(c -> c.getCategoryName().contains("Shopping")).map(Category::getId).findFirst().orElse(3L);
            Long entertainId = cats.stream().filter(c -> c.getCategoryName().contains("Entertainment")).map(Category::getId).findFirst().orElse(4L);
            Long utilsId = cats.stream().filter(c -> c.getCategoryName().contains("Utilities")).map(Category::getId).findFirst().orElse(5L);
            Long healthId = cats.stream().filter(c -> c.getCategoryName().contains("Health")).map(Category::getId).findFirst().orElse(6L);
            Long eduId = cats.stream().filter(c -> c.getCategoryName().contains("Education")).map(Category::getId).findFirst().orElse(7L);
            Long salaryId = cats.stream().filter(c -> c.getCategoryName().contains("Salary")).map(Category::getId).findFirst().orElse(9L);
            Long freelanceId = cats.stream().filter(c -> c.getCategoryName().contains("Freelance")).map(Category::getId).findFirst().orElse(10L);

            Long accId = accs.get(0).getId();
            Long acc2Id = accs.size() > 1 ? accs.get(1).getId() : accId;

            Object[][] txns = {
                // Income
                {accId, 85000.0, "INCOME", salaryId, "Monthly Salary - TCS", LocalDate.now().withDayOfMonth(1), "BANK_TRANSFER"},
                {accId, 85000.0, "INCOME", salaryId, "Monthly Salary - TCS", LocalDate.now().minusMonths(1).withDayOfMonth(1), "BANK_TRANSFER"},
                {accId, 85000.0, "INCOME", salaryId, "Monthly Salary - TCS", LocalDate.now().minusMonths(2).withDayOfMonth(1), "BANK_TRANSFER"},
                {accId, 85000.0, "INCOME", salaryId, "Monthly Salary - TCS", LocalDate.now().minusMonths(3).withDayOfMonth(1), "BANK_TRANSFER"},
                {accId, 85000.0, "INCOME", salaryId, "Monthly Salary - TCS", LocalDate.now().minusMonths(4).withDayOfMonth(1), "BANK_TRANSFER"},
                {accId, 85000.0, "INCOME", salaryId, "Monthly Salary - TCS", LocalDate.now().minusMonths(5).withDayOfMonth(1), "BANK_TRANSFER"},
                {acc2Id, 25000.0, "INCOME", freelanceId, "Freelance Project - React App", LocalDate.now().minusDays(10), "BANK_TRANSFER"},
                {acc2Id, 18000.0, "INCOME", freelanceId, "Freelance Project - API Dev", LocalDate.now().minusMonths(1).minusDays(5), "BANK_TRANSFER"},
                // Expenses - current month
                {accId, 4500.0, "EXPENSE", foodId, "Swiggy - Weekly groceries", LocalDate.now().minusDays(2), "CARD"},
                {accId, 850.0, "EXPENSE", foodId, "Zomato - Dinner", LocalDate.now().minusDays(3), "CARD"},
                {accId, 1200.0, "EXPENSE", foodId, "BigBasket - Monthly groceries", LocalDate.now().minusDays(5), "CARD"},
                {acc2Id, 2800.0, "EXPENSE", transportId, "Ola - Monthly rides", LocalDate.now().minusDays(4), "CARD"},
                {acc2Id, 1500.0, "EXPENSE", transportId, "Petrol - Bike", LocalDate.now().minusDays(7), "CASH"},
                {accId, 8500.0, "EXPENSE", shoppingId, "Amazon - Electronics", LocalDate.now().minusDays(6), "CARD"},
                {accId, 3200.0, "EXPENSE", shoppingId, "Myntra - Clothes", LocalDate.now().minusDays(8), "CARD"},
                {accId, 1800.0, "EXPENSE", entertainId, "Netflix + Hotstar subscription", LocalDate.now().minusDays(1), "CARD"},
                {accId, 2500.0, "EXPENSE", entertainId, "PVR - Movie outing", LocalDate.now().minusDays(9), "CARD"},
                {acc2Id, 4200.0, "EXPENSE", utilsId, "Electricity + Internet bill", LocalDate.now().minusDays(3), "BANK_TRANSFER"},
                {acc2Id, 1500.0, "EXPENSE", utilsId, "Mobile recharge", LocalDate.now().minusDays(12), "CARD"},
                {accId, 3500.0, "EXPENSE", healthId, "Apollo Pharmacy", LocalDate.now().minusDays(11), "CARD"},
                {accId, 5000.0, "EXPENSE", eduId, "Udemy courses", LocalDate.now().minusDays(14), "CARD"},
                // Previous months
                {accId, 4200.0, "EXPENSE", foodId, "Swiggy - Food delivery", LocalDate.now().minusMonths(1).minusDays(5), "CARD"},
                {accId, 2600.0, "EXPENSE", transportId, "Uber rides", LocalDate.now().minusMonths(1).minusDays(8), "CARD"},
                {accId, 6800.0, "EXPENSE", shoppingId, "Flipkart - Big Billion Day", LocalDate.now().minusMonths(1).minusDays(12), "CARD"},
                {accId, 1800.0, "EXPENSE", entertainId, "Spotify + OTT", LocalDate.now().minusMonths(1).minusDays(2), "CARD"},
                {acc2Id, 4000.0, "EXPENSE", utilsId, "Bills payment", LocalDate.now().minusMonths(1).minusDays(3), "BANK_TRANSFER"},
                {accId, 3800.0, "EXPENSE", foodId, "Restaurant dining", LocalDate.now().minusMonths(2).minusDays(7), "CARD"},
                {accId, 2200.0, "EXPENSE", transportId, "Ola + Rapido", LocalDate.now().minusMonths(2).minusDays(10), "CARD"},
                {accId, 12000.0, "EXPENSE", shoppingId, "Diwali shopping", LocalDate.now().minusMonths(2).minusDays(15), "CARD"},
                {acc2Id, 4500.0, "EXPENSE", utilsId, "Utility bills", LocalDate.now().minusMonths(2).minusDays(4), "BANK_TRANSFER"},
                {accId, 4100.0, "EXPENSE", foodId, "Grocery + dining", LocalDate.now().minusMonths(3).minusDays(6), "CARD"},
                {accId, 3000.0, "EXPENSE", transportId, "Travel expenses", LocalDate.now().minusMonths(3).minusDays(9), "CASH"},
                {accId, 5500.0, "EXPENSE", shoppingId, "Online shopping", LocalDate.now().minusMonths(3).minusDays(11), "CARD"},
                {accId, 3900.0, "EXPENSE", foodId, "Food expenses", LocalDate.now().minusMonths(4).minusDays(5), "CARD"},
                {accId, 2800.0, "EXPENSE", transportId, "Commute expenses", LocalDate.now().minusMonths(4).minusDays(8), "CARD"},
                {accId, 4200.0, "EXPENSE", foodId, "Monthly food", LocalDate.now().minusMonths(5).minusDays(4), "CARD"},
                {accId, 2500.0, "EXPENSE", transportId, "Transport", LocalDate.now().minusMonths(5).minusDays(7), "CARD"},
            };

            for (Object[] t : txns) {
                Transaction tx = new Transaction();
                tx.setAccountId((Long) t[0]);
                tx.setAmount((Double) t[1]);
                tx.setTransactionType(Transaction.TransactionType.valueOf((String) t[2]));
                tx.setCategoryId((Long) t[3]);
                tx.setDescription((String) t[4]);
                tx.setTransactionDate((LocalDate) t[5]);
                tx.setPaymentMethod(Transaction.PaymentMethod.valueOf((String) t[6]));
                tx.setCreatedDate(LocalDateTime.now());
                transactionRepository.save(tx);
            }
        }

        if (budgetRepository.count() == 0) {
            List<Category> cats = categoryRepository.findAll();
            if (cats.isEmpty()) return;

            Long foodId = cats.stream().filter(c -> c.getCategoryName().contains("Food")).map(Category::getId).findFirst().orElse(1L);
            Long transportId = cats.stream().filter(c -> c.getCategoryName().contains("Transport")).map(Category::getId).findFirst().orElse(2L);
            Long shoppingId = cats.stream().filter(c -> c.getCategoryName().contains("Shopping")).map(Category::getId).findFirst().orElse(3L);
            Long entertainId = cats.stream().filter(c -> c.getCategoryName().contains("Entertainment")).map(Category::getId).findFirst().orElse(4L);
            Long utilsId = cats.stream().filter(c -> c.getCategoryName().contains("Utilities")).map(Category::getId).findFirst().orElse(5L);

            Object[][] budgets = {
                {"Food & Dining Budget", foodId, 8000.0, 6550.0},
                {"Transport Budget", transportId, 5000.0, 4300.0},
                {"Shopping Budget", shoppingId, 10000.0, 11700.0},
                {"Entertainment Budget", entertainId, 3000.0, 4300.0},
                {"Utilities Budget", utilsId, 6000.0, 5700.0},
            };

            LocalDate start = LocalDate.now().withDayOfMonth(1);
            LocalDate end = start.plusMonths(1).minusDays(1);

            for (Object[] b : budgets) {
                Budget budget = new Budget();
                budget.setBudgetName((String) b[0]);
                budget.setCategoryId((Long) b[1]);
                budget.setAmount((Double) b[2]);
                budget.setBudgetAmount((Double) b[2]);
                budget.setSpent((Double) b[3]);
                budget.setSpentAmount((Double) b[3]);
                budget.setPeriod("MONTHLY");
                budget.setStartDate(start);
                budget.setEndDate(end);
                budget.setActive(true);
                budget.setCreatedDate(LocalDateTime.now());
                budgetRepository.save(budget);
            }
        }

        if (goalRepository.count() == 0) {
            Object[][] goals = {
                {"Emergency Fund", 300000.0, 125000.0, LocalDate.now().plusMonths(12), "Build 3-month emergency fund"},
                {"Goa Vacation", 50000.0, 22000.0, LocalDate.now().plusMonths(4), "Family trip to Goa"},
                {"New Laptop", 80000.0, 45000.0, LocalDate.now().plusMonths(3), "MacBook Pro for work"},
                {"Home Down Payment", 1000000.0, 280000.0, LocalDate.now().plusYears(2), "20% down payment for apartment"},
            };

            for (Object[] g : goals) {
                Goal goal = new Goal();
                goal.setGoalName((String) g[0]);
                goal.setTargetAmount((Double) g[1]);
                goal.setCurrentAmount((Double) g[2]);
                goal.setTargetDate((LocalDate) g[3]);
                goal.setDescription((String) g[4]);
                goalRepository.save(goal);
            }
        }
    }
}
