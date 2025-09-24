package com.gestionnotes.controller;

import com.gestionnotes.model.Grade;
import com.gestionnotes.service.GradeService;
import com.gestionnotes.dto.GradeDto;
import com.gestionnotes.dto.GradeUpdateDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/grades")
@CrossOrigin(origins = "*")
public class GradeController {
    @Autowired
    private GradeService gradeService;

    @GetMapping("/student/{id}")
    public List<GradeDto> getGradesByStudent(@PathVariable Long id) {
        return gradeService.getGradesByStudentId(id).stream().map(grade -> {
            GradeDto dto = new GradeDto();
            dto.setId(grade.getId());
            dto.setCourseName(grade.getCourse() != null ? grade.getCourse().getName() : null);
            dto.setValue(grade.getValue());
            dto.setCourseCoefficient(grade.getCourse() != null ? grade.getCourse().getCoefficient() : null);
            dto.setComment(grade.getComment());
            return dto;
        }).collect(Collectors.toList());
    }

    @GetMapping("/course/{courseId}/students")
    public ResponseEntity<List<GradeDto>> getGradesByCourse(@PathVariable Long courseId) {
        log.info("Récupération des notes pour le cours {}", courseId);
        List<Grade> grades = gradeService.getGradesByCourseId(courseId);
        List<GradeDto> dtos = grades.stream()
            .map(grade -> {
                GradeDto dto = new GradeDto();
                dto.setId(grade.getId());
                dto.setStudentId(grade.getStudent().getId());
                dto.setStudentName(grade.getStudent().getFirstName() + " " + grade.getStudent().getLastName());
                dto.setCourseId(grade.getCourse().getId());
                dto.setCourseName(grade.getCourse().getName());
                dto.setValue(grade.getValue());
                dto.setComment(grade.getComment());
                return dto;
            })
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/course/{courseId}/student/{studentId}")
    public ResponseEntity<GradeDto> createOrUpdateGrade(
            @PathVariable Long courseId,
            @PathVariable Long studentId,
            @RequestBody GradeUpdateDto gradeUpdate) {
        log.info("Création/Mise à jour de la note pour l'étudiant {} dans le cours {}", studentId, courseId);
        Grade grade = gradeService.createOrUpdateGrade(courseId, studentId, gradeUpdate.getValue(), gradeUpdate.getComment());
        
        GradeDto dto = new GradeDto();
        dto.setId(grade.getId());
        dto.setStudentId(grade.getStudent().getId());
        dto.setStudentName(grade.getStudent().getFirstName() + " " + grade.getStudent().getLastName());
        dto.setCourseId(grade.getCourse().getId());
        dto.setCourseName(grade.getCourse().getName());
        dto.setValue(grade.getValue());
        dto.setComment(grade.getComment());
        
        return ResponseEntity.ok(dto);
    }

    @DeleteMapping("/{gradeId}")
    public ResponseEntity<Void> deleteGrade(@PathVariable Long gradeId) {
        log.info("Suppression de la note {}", gradeId);
        gradeService.deleteGrade(gradeId);
        return ResponseEntity.ok().build();
    }
} 