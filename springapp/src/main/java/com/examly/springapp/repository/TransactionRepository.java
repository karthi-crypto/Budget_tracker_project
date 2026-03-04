package com.examly.springapp.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.examly.springapp.model.Transaction;

public interface TransactionRepository extends JpaRepository<Transaction,Long>{

    @Query("SELECT t FROM Transaction t WHERE " +
           "(:categoryId IS NULL OR t.categoryId = :categoryId) AND " +
           "(:accountId IS NULL OR t.accountId = :accountId) AND " +
           "(:transactionType IS NULL OR t.transactionType = :transactionType) AND " +
           "(:paymentMethod IS NULL OR t.paymentMethod = :paymentMethod) AND " +
           "(:startDate IS NULL OR t.transactionDate >= :startDate) AND " +
           "(:endDate IS NULL OR t.transactionDate <= :endDate) AND " +
           "(:minAmount IS NULL OR t.amount >= :minAmount) AND " +
           "(:maxAmount IS NULL OR t.amount <= :maxAmount) AND " +
           "(:description IS NULL OR LOWER(t.description) LIKE LOWER(CONCAT('%', :description, '%')))")
    Page<Transaction> findTransactionsWithFilters(
            @Param("categoryId") Long categoryId,
            @Param("accountId") Long accountId,
            @Param("transactionType") Transaction.TransactionType transactionType,
            @Param("paymentMethod") Transaction.PaymentMethod paymentMethod,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("minAmount") Double minAmount,
            @Param("maxAmount") Double maxAmount,
            @Param("description") String description,
            Pageable pageable);
}