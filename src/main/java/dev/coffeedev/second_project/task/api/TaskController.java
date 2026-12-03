package dev.coffeedev.second_project.task.api;

import com.fasterxml.jackson.databind.JsonNode;
import dev.coffeedev.second_project.task.domain.Category;
import dev.coffeedev.second_project.task.domain.Task;
import dev.coffeedev.second_project.task.repository.CategoryRepository;
import dev.coffeedev.second_project.task.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import static dev.coffeedev.second_project.task.api.TaskDtos.*;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {
    private final TaskRepository tasks;
    private final CategoryRepository categories;
    public TaskController(TaskRepository tasks, CategoryRepository categories) { this.tasks = tasks; this.categories = categories; }

    @GetMapping
    public List<TaskResponse> list(@RequestParam(name = "category_id", required = false) Long categoryId,
                                   @RequestParam(required = false) Boolean completed) {
        List<Task> result;
        if (categoryId != null && completed != null) result = tasks.findByCategory_IdAndCompletedOrderByCreatedAtDesc(categoryId, completed);
        else if (categoryId != null) result = tasks.findByCategory_IdOrderByCreatedAtDesc(categoryId);
        else if (completed != null) result = tasks.findByCompletedOrderByCreatedAtDesc(completed);
        else result = tasks.findAllByOrderByCreatedAtDesc();
        return result.stream().map(TaskResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse create(@RequestBody TaskCreateRequest request) {
        if (request == null || request.title() == null || request.title().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task title is required");
        Category category = request.categoryId() == null ? null : requireCategory(request.categoryId());
        Task created = tasks.save(new Task(request.title().trim(), request.description(), category));
        return TaskResponse.from(tasks.findWithCategoryById(created.getId()).orElseThrow());
    }

    @PatchMapping(params = "id")
    @Transactional
    public TaskResponse update(@RequestParam Long id, @RequestBody JsonNode body) {
        Task task = tasks.findWithCategoryById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        if (body.has("title")) {
            String title = body.path("title").asText("").trim();
            if (title.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task title cannot be empty");
            task.setTitle(title);
        }
        if (body.has("description")) task.setDescription(body.get("description").isNull() ? null : body.get("description").asText());
        if (body.has("completed")) {
            if (!body.get("completed").isBoolean()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "completed must be a boolean");
            task.setCompleted(body.get("completed").booleanValue());
        }
        if (body.has("category_id")) task.setCategory(body.get("category_id").isNull() ? null : requireCategory(body.get("category_id").asLong()));
        return TaskResponse.from(task);
    }

    @DeleteMapping(params = "id")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestParam Long id) {
        if (!tasks.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
        tasks.deleteById(id);
    }

    private Category requireCategory(Long id) {
        return categories.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found"));
    }
}
