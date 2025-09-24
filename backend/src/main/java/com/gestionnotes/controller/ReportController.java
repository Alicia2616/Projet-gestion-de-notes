package com.gestionnotes.controller;

import com.gestionnotes.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.HashMap;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/reports")
@CrossOrigin(origins = "*")
public class ReportController {
    @Autowired
    private ReportService reportService;

    @GetMapping("/student/{id}/pdf")
    public ResponseEntity<byte[]> downloadStudentReport(@PathVariable Long id) throws Exception {
        byte[] pdf = reportService.generateStudentReportPdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=releve-notes.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/student/{id}/send-email")
    public ResponseEntity<Map<String, String>> sendStudentReportByEmail(@PathVariable Long id, @RequestBody Map<String, String> body) throws Exception {
        log.info("Début de l'envoi du relevé par email pour l'étudiant {} à l'adresse {}", id, body.get("email"));
        try {
            reportService.sendStudentReportByEmail(id, body.get("email"));
            Map<String, String> response = new HashMap<>();
            response.put("message", "Email envoyé avec succès");
            log.info("Email envoyé avec succès pour l'étudiant {}", id);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Erreur lors de l'envoi de l'email pour l'étudiant {}: {}", id, e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de l'envoi de l'email: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
} 