package com.gestionnotes.controller;

import com.gestionnotes.model.Course;
import com.gestionnotes.model.User;
import com.gestionnotes.service.CourseService;
import com.gestionnotes.service.UserService;
import com.gestionnotes.dto.CourseDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Set;

@Slf4j
@RestController
@RequestMapping("/courses")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class CourseController {
    @Autowired
    private CourseService courseService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<?> getAllCourses() {
        log.info("=== Getting all courses ===");
        try {
            List<Course> courses = courseService.getAllCourses();
            List<CourseDto> dtos = courses.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting all courses: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error getting courses", "message", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Long id) {
        log.info("=== Getting course with ID {} ===", id);
        try {
            Course course = courseService.getCourseById(id);
            return ResponseEntity.ok(convertToDto(course));
        } catch (Exception e) {
            log.error("Error getting course {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Course not found", "message", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createCourse(@RequestBody CourseDto courseDto, Authentication authentication) {
        log.info("Creating new course: {}", courseDto);
        try {
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            User currentUser = userService.findByEmail(userDetails.getUsername());
            
            Course course = new Course();
            course.setCode(courseDto.getCode());
            course.setName(courseDto.getName());
            course.setDescription(courseDto.getDescription());
            course.setCoefficient(courseDto.getCoefficient());
            
            // Si aucun enseignant n'est spécifié, utiliser l'utilisateur courant
            if (courseDto.getTeacherIds() == null || courseDto.getTeacherIds().isEmpty()) {
                courseDto.setTeacherIds(Set.of(currentUser.getId()));
            }
            
            Course createdCourse = courseService.createCourse(course, courseDto.getTeacherIds());
            return ResponseEntity.ok(convertToDto(createdCourse));
        } catch (Exception e) {
            log.error("Error creating course", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Error creating course", "message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCourse(@PathVariable Long id, @RequestBody CourseDto courseDto) {
        log.info("=== Updating course {}: {} ===", id, courseDto);
        try {
            Course course = convertToEntity(courseDto);
            course.setId(id);
            Course updatedCourse = courseService.updateCourse(course);
            return ResponseEntity.ok(convertToDto(updatedCourse));
        } catch (Exception e) {
            log.error("Error updating course {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Error updating course", "message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        log.info("=== Deleting course {} ===", id);
        try {
            courseService.deleteCourse(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            log.error("Error deleting course {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Error deleting course", "message", e.getMessage()));
        }
    }

    @GetMapping("/teacher/{id}")
    public ResponseEntity<?> getCoursesByTeacher(@PathVariable Long id) {
        log.info("=== Getting courses for teacher {} ===", id);
        try {
            List<Course> courses = courseService.getCoursesByTeacherId(id);
            List<CourseDto> dtos = courses.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting courses for teacher {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error getting courses", "message", e.getMessage()));
        }
    }

    @GetMapping("/student/{id}")
    public ResponseEntity<?> getCoursesByStudent(@PathVariable Long id) {
        log.info("=== Getting courses for student {} ===", id);
        try {
            List<Course> courses = courseService.getCoursesByStudentId(id);
            List<CourseDto> dtos = courses.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting courses for student {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error getting courses", "message", e.getMessage()));
        }
    }

    private CourseDto convertToDto(Course course) {
        CourseDto dto = new CourseDto();
        dto.setId(course.getId());
        dto.setCode(course.getCode());
        dto.setName(course.getName());
        dto.setDescription(course.getDescription());
        dto.setCoefficient(course.getCoefficient());
        dto.setTeacherIds(course.getTeachers().stream()
            .map(User::getId)
            .collect(Collectors.toSet()));
        return dto;
    }

    private Course convertToEntity(CourseDto dto) {
        Course course = new Course();
        course.setId(dto.getId());
        course.setCode(dto.getCode());
        course.setName(dto.getName());
        course.setDescription(dto.getDescription());
        course.setCoefficient(dto.getCoefficient());
        return course;
    }
} 