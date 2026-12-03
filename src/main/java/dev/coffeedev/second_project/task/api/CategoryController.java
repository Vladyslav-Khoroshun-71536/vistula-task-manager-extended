package dev.coffeedev.second_project.task.api;

import dev.coffeedev.second_project.task.domain.Category;
import dev.coffeedev.second_project.task.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import static dev.coffeedev.second_project.task.api.TaskDtos.*;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {
    private final CategoryRepository categories;
    public CategoryController(CategoryRepository categories) { this.categories = categories; }

    @GetMapping
    public List<CategoryResponse> list() { return categories.findAll().stream().map(CategoryResponse::from).toList(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@RequestBody CategoryRequest request) {
        String name = request == null || request.name() == null ? "" : request.name().trim();
        if (name.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category name is required");
        if (categories.existsByNameIgnoreCase(name)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
        return CategoryResponse.from(categories.save(new Category(name)));
    }
}
