package com.gestionnotes.dto;

import lombok.Data;

@Data
public class GradeDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private Long courseId;
    private String courseName;
    private Double value;
    private String comment;
    private Double courseCoefficient;
} 