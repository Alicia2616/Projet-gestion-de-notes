package com.gestionnotes.service;

public interface ReportService {
    byte[] generateStudentReportPdf(Long studentId) throws Exception;
    void sendStudentReportByEmail(Long studentId, String email) throws Exception;
} 