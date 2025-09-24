package com.gestionnotes.service;

import com.gestionnotes.model.Grade;
import com.gestionnotes.model.Course;
import com.gestionnotes.model.User;
import com.gestionnotes.repository.GradeRepository;
import com.gestionnotes.repository.CourseRepository;
import com.gestionnotes.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.extern.slf4j.Slf4j;
import java.util.List;

@Slf4j
@Service
public class GradeService {
    @Autowired
    private GradeRepository gradeRepository;
    
    @Autowired
    private CourseRepository courseRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<Grade> getGradesByStudentId(Long studentId) {
        return gradeRepository.findByStudentId(studentId);
    }

    public List<Grade> getGradesByCourseId(Long courseId) {
        return gradeRepository.findByCourseId(courseId);
    }

    public List<Grade> getGradesByTeacherId(Long teacherId) {
        return gradeRepository.findByTeacherId(teacherId);
    }

    public List<Grade> getGradesByStudentAndCourse(Long studentId, Long courseId) {
        return gradeRepository.findByStudentIdAndCourseId(studentId, courseId);
    }

    @Transactional
    public Grade createOrUpdateGrade(Long courseId, Long studentId, Double value, String comment) {
        Course course = courseRepository.findById(courseId)
            .orElseThrow(() -> new RuntimeException("Cours non trouvé"));
            
        User student = userRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Étudiant non trouvé"));

        Grade grade = gradeRepository.findByCourseIdAndStudentId(courseId, studentId)
            .orElse(new Grade());

        grade.setCourse(course);
        grade.setStudent(student);
        grade.setValue(value);
        grade.setComment(comment);

        log.info("Sauvegarde de la note {} pour l'étudiant {} dans le cours {}", 
            value, student.getFirstName() + " " + student.getLastName(), course.getName());
            
        return gradeRepository.save(grade);
    }

    @Transactional
    public void deleteGrade(Long gradeId) {
        gradeRepository.deleteById(gradeId);
    }
} 