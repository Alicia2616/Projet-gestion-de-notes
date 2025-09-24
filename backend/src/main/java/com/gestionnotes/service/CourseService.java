package com.gestionnotes.service;

import com.gestionnotes.model.Course;
import com.gestionnotes.model.User;
import com.gestionnotes.repository.CourseRepository;
import com.gestionnotes.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<Course> getAllCourses() {
        log.info("Getting all courses");
        return courseRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Course getCourseById(Long id) {
        log.info("Getting course with ID: {}", id);
        return courseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cours non trouvé avec l'ID: " + id));
    }

    @Transactional
    public Course createCourse(Course course, Set<Long> teacherIds) {
        log.info("Creating new course: {} for teachers: {}", course, teacherIds);
        
        // Vérifier si le code du cours existe déjà
        if (courseRepository.existsByCode(course.getCode())) {
            throw new RuntimeException("Un cours avec ce code existe déjà");
        }

        // Récupérer les enseignants
        Set<User> teachers = teacherIds.stream()
            .map(id -> userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enseignant non trouvé avec l'ID: " + id)))
            .collect(Collectors.toSet());
        
        // Ajouter les enseignants au cours
        course.setTeachers(teachers);
        
        // Sauvegarder le cours
        Course savedCourse = courseRepository.save(course);
        log.info("Course created successfully: {}", savedCourse);
        
        return savedCourse;
    }

    @Transactional
    public Course updateCourse(Course course) {
        log.info("Updating course: {}", course);
        // Vérifier si le cours existe
        Course existingCourse = courseRepository.findById(course.getId())
            .orElseThrow(() -> new RuntimeException("Cours non trouvé avec l'ID: " + course.getId()));
        
        // Vérifier si le nouveau code n'est pas déjà utilisé par un autre cours
        if (!existingCourse.getCode().equals(course.getCode()) && 
            courseRepository.existsByCode(course.getCode())) {
            throw new RuntimeException("Un cours avec ce code existe déjà");
        }
        
        return courseRepository.save(course);
    }

    @Transactional
    public void deleteCourse(Long id) {
        log.info("Deleting course with ID: {}", id);
        // Vérifier si le cours existe
        if (!courseRepository.existsById(id)) {
            throw new RuntimeException("Cours non trouvé avec l'ID: " + id);
        }
        courseRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<Course> getCoursesByTeacherId(Long teacherId) {
        log.info("Getting courses for teacher with ID: {}", teacherId);
        
        // Vérifier si l'enseignant existe
        User teacher = userRepository.findById(teacherId)
            .orElseThrow(() -> new RuntimeException("Enseignant non trouvé avec l'ID: " + teacherId));
            
        log.info("Found teacher: {} {}", teacher.getFirstName(), teacher.getLastName());
        
        // Récupérer les cours de l'enseignant
        List<Course> courses = courseRepository.findByTeacherId(teacherId);
        log.info("Found {} courses for teacher {}", courses.size(), teacherId);
        
        return courses;
    }

    @Transactional(readOnly = true)
    public List<Course> getCoursesByStudentId(Long studentId) {
        log.info("Getting courses for student with ID: {}", studentId);
        
        // Vérifier si l'étudiant existe
        User student = userRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Étudiant non trouvé avec l'ID: " + studentId));
            
        log.info("Found student: {} {}", student.getFirstName(), student.getLastName());
        
        // Récupérer les cours de l'étudiant
        List<Course> courses = courseRepository.findByStudentId(studentId);
        log.info("Found {} courses for student {}", courses.size(), studentId);
        
        return courses;
    }
} 