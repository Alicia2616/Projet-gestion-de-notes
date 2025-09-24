package com.gestionnotes.repository;

import com.gestionnotes.model.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByStudentId(Long studentId);
    List<Grade> findByCourseId(Long courseId);
    Optional<Grade> findByCourseIdAndStudentId(Long courseId, Long studentId);
    List<Grade> findByTeacherId(Long teacherId);
    List<Grade> findByStudentIdAndCourseId(Long studentId, Long courseId);
} 