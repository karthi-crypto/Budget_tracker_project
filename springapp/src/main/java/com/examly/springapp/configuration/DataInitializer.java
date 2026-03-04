package com.examly.springapp.configuration;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import com.examly.springapp.model.User;
import com.examly.springapp.model.Category;
import com.examly.springapp.model.Account;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.repository.CategoryRepository;
import com.examly.springapp.repository.AccountRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Autowired
    private AccountRepository accountRepository;

    @Override
    public void run(String... args) throws Exception {
        // Create default user if none exists
        if (userRepository.count() == 0) {
            User defaultUser = new User();
            defaultUser.setUsername("admin");
            defaultUser.setPassword("admin123");
            defaultUser.setFirstName("Admin");
            defaultUser.setLastName("User");
            defaultUser.setEmail("admin@example.com");
            defaultUser.setRole(User.Role.PRIMARY_USER);
            userRepository.save(defaultUser);
        }

        // Create default categories if none exist
        if (categoryRepository.count() == 0) {
            String[] expenseCategories = {"Food", "Transportation", "Entertainment", "Utilities", "Healthcare"};
            String[] incomeCategories = {"Salary", "Freelance", "Investment"};
            
            for (String catName : expenseCategories) {
                Category category = new Category();
                category.setCategoryName(catName);
                category.setCategoryType(Category.CategoryType.EXPENSE);
                categoryRepository.save(category);
            }
            
            for (String catName : incomeCategories) {
                Category category = new Category();
                category.setCategoryName(catName);
                category.setCategoryType(Category.CategoryType.INCOME);
                categoryRepository.save(category);
            }
        }

        // Create default account if none exists
        if (accountRepository.count() == 0) {
            Account defaultAccount = new Account();
            defaultAccount.setAccountName("Main Checking");
            defaultAccount.setAccountType(Account.AccountType.CHECKING);
            defaultAccount.setBalance(1000.0);
            defaultAccount.setCurrency("USD");
            accountRepository.save(defaultAccount);
        }
    }
}