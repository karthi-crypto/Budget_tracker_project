package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import com.examly.springapp.dto.TransactionPageRequest;
import com.examly.springapp.dto.TransactionPageResponse;
import com.examly.springapp.model.Transaction;
import com.examly.springapp.repository.TransactionRepository;

import java.util.List;
import java.util.Optional;

@Service
public class TransactionService {
    @Autowired
    private TransactionRepository transactionRepository;

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public Optional<Transaction> getTransactionById(Long id) {
        return transactionRepository.findById(id);
    }

    public Transaction createTransaction(Transaction transaction) {
        return transactionRepository.save(transaction);
    }

    public String updateTransaction(Long id, Transaction transactionDetails) {
        if(transactionRepository.existsById(id)) {
           // transactionDetails.setId(id);
            transactionRepository.save(transactionDetails);
            return "Transaction updated successfully";
        }
        return "Transaction not found";
    }

    public String deleteTransaction(Long id) {
        if(transactionRepository.existsById(id)) {
            transactionRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Data no found";
    }

    public TransactionPageResponse getTransactionsWithPaginationAndFilters(TransactionPageRequest request) {
        Sort sort = Sort.by(Sort.Direction.fromString(request.getSortDirection()), request.getSortBy());
        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);
        
        Transaction.TransactionType transactionType = null;
        if (request.getTransactionType() != null && !request.getTransactionType().isEmpty()) {
            transactionType = Transaction.TransactionType.valueOf(request.getTransactionType().toUpperCase());
        }
        
        Transaction.PaymentMethod paymentMethod = null;
        if (request.getPaymentMethod() != null && !request.getPaymentMethod().isEmpty()) {
            paymentMethod = Transaction.PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase());
        }
        
        Page<Transaction> page = transactionRepository.findTransactionsWithFilters(
                request.getCategoryId(),
                request.getAccountId(),
                transactionType,
                paymentMethod,
                request.getStartDate(),
                request.getEndDate(),
                request.getMinAmount(),
                request.getMaxAmount(),
                request.getDescription(),
                pageable
        );
        
        TransactionPageResponse response = new TransactionPageResponse();
        response.setContent(page.getContent());
        response.setPage(page.getNumber());
        response.setSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setFirst(page.isFirst());
        response.setLast(page.isLast());
        response.setHasNext(page.hasNext());
        response.setHasPrevious(page.hasPrevious());
        
        return response;
    }
}