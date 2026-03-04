package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Category;
import com.examly.springapp.repository.CategoryRepository;

import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {
    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    public String updateCategory(Long id, Category categoryDetails) {
        if(categoryRepository.existsById(id)) {
            categoryDetails.setId(id);
            categoryRepository.save(categoryDetails);
            return "Category updated successfully";
        }
        return "Category not found";
    }

    public String deleteCategory(Long id) {
        if(categoryRepository.existsById(id)) {
            categoryRepository.deleteById(id);
            return "Deleted successfully";
        }
        return "Category not found";
    }
}