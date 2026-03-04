package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Account;
import com.examly.springapp.repository.AccountRepository;

import java.util.List;
import java.util.Optional;

@Service
public class AccountService {
    @Autowired
    private AccountRepository accountRepository;

    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    public Optional<Account> getAccountById(Long id) {
        return accountRepository.findById(id);
    }

    public Account createAccount(Account account) {
        return accountRepository.save(account);
    }

    public String updateAccount(Long id, Account accountDetails) {
        if(accountRepository.existsById(id)) {
            accountDetails.setId(id);
            accountRepository.save(accountDetails);
            return "Account updated successfully";
        }
        return "Account not found";
    }

    public String deleteAccount(Long id) {
        if(accountRepository.existsById(id)) {
            accountRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Account not found";
    }
}