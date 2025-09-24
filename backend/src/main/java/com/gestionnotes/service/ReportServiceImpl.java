package com.gestionnotes.service;

import com.gestionnotes.model.Grade;
import com.gestionnotes.model.User;
import com.gestionnotes.repository.GradeRepository;
import com.gestionnotes.repository.UserRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import lombok.extern.slf4j.Slf4j;
import java.io.ByteArrayOutputStream;
import java.util.List;

@Slf4j
@Service
public class ReportServiceImpl implements ReportService {
    @Autowired
    private GradeRepository gradeRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private JavaMailSender mailSender;
    @Value("${spring.mail.username}")
    private String fromEmail;

    @Override
    public byte[] generateStudentReportPdf(Long studentId) throws Exception {
        User student = userRepository.findById(studentId).orElseThrow(() -> new RuntimeException("Étudiant non trouvé"));
        List<Grade> grades = gradeRepository.findByStudentId(studentId);

        // Calcul de la moyenne pondérée
        double sommeNotesCoeff = 0.0, sommeCoeff = 0.0;
        for (Grade g : grades) {
            double coeff = (g.getCourse() != null) ? g.getCourse().getCoefficient() : 1.0;
            sommeNotesCoeff += (g.getValue() * coeff);
            sommeCoeff += coeff;
        }
        double moyenne = (sommeCoeff > 0) ? (sommeNotesCoeff / sommeCoeff) : 0.0;

        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            PDPageContentStream content = new PDPageContentStream(doc, page);

            // Titre
            content.setFont(PDType1Font.HELVETICA_BOLD, 18);
            content.beginText();
            content.newLineAtOffset(50, 770);
            content.showText("Relevé de notes de " + student.getFirstName() + " " + student.getLastName());
            content.endText();

            // Moyenne (supprimée en haut)

            // En-tête du tableau
            float y = 730; // (y a été remonté car on n'affiche plus la moyenne en haut)
            content.setFont(PDType1Font.HELVETICA_BOLD, 12);
            content.beginText();
            content.newLineAtOffset(50, y);
            content.showText("Matière");
            content.newLineAtOffset(200, 0);
            content.showText("Note");
            content.newLineAtOffset(100, 0);
            content.showText("Coeff");
            content.endText();

            // Ligne de séparation
            content.moveTo(50, y - 5);
            content.lineTo(400, y - 5);
            content.stroke();

            // Lignes du tableau
            content.setFont(PDType1Font.HELVETICA, 12);
            y -= 25;
            for (Grade g : grades) {
                content.beginText();
                content.newLineAtOffset(50, y);
                content.showText(g.getCourse() != null ? g.getCourse().getName() : "N/A");
                content.newLineAtOffset(200, 0);
                content.showText(String.valueOf(g.getValue()));
                content.newLineAtOffset(100, 0);
                content.showText(String.valueOf(g.getCourse() != null ? g.getCourse().getCoefficient() : 1.0));
                content.endText();
                y -= 20;
            }

            // Ligne de séparation finale
            content.moveTo(50, y + 10);
            content.lineTo(400, y + 10);
            content.stroke();

            // Affichage de la moyenne en bas du tableau
            content.setFont(PDType1Font.HELVETICA_BOLD, 13);
            content.beginText();
            content.newLineAtOffset(50, y - 10);
            content.showText("Moyenne générale : " + String.format("%.2f", moyenne));
            content.endText();

            content.close();
            doc.save(baos);
            return baos.toByteArray();
        }
    }

    @Override
    public void sendStudentReportByEmail(Long studentId, String email) throws Exception {
        log.info("Début de l'envoi du relevé pour l'étudiant {} à l'adresse {}", studentId, email);
        
        User student = userRepository.findById(studentId)
            .orElseThrow(() -> {
                log.error("Étudiant non trouvé avec l'ID: {}", studentId);
                return new RuntimeException("Étudiant non trouvé");
            });
        
        log.info("Étudiant trouvé: {} {}", student.getFirstName(), student.getLastName());
        
        // Générer le PDF
        log.info("Génération du PDF pour l'étudiant {}", studentId);
        byte[] pdfBytes = generateStudentReportPdf(studentId);
        log.info("PDF généré avec succès, taille: {} bytes", pdfBytes.length);
        
        try {
            // Créer le message email
            log.info("Création du message email depuis {} vers {}", fromEmail, email);
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(email);
            helper.setSubject("Relevé de notes - " + student.getFirstName() + " " + student.getLastName());
            
            String emailContent = String.format(
                "Bonjour %s %s,\n\n" +
                "Veuillez trouver ci-joint votre relevé de notes.\n\n" +
                "Cordialement,\n" +
                "L'équipe de gestion des notes",
                student.getFirstName(),
                student.getLastName()
            );
            
            helper.setText(emailContent);
            
            // Attacher le PDF
            log.info("Attachement du PDF au message");
            helper.addAttachment(
                "releve-notes.pdf",
                new ByteArrayResource(pdfBytes),
                "application/pdf"
            );
            
            // Envoyer l'email
            log.info("Tentative d'envoi de l'email");
            mailSender.send(message);
            log.info("Email envoyé avec succès");
            
        } catch (MessagingException e) {
            log.error("Erreur lors de l'envoi de l'email: {}", e.getMessage(), e);
            throw new RuntimeException("Erreur lors de l'envoi de l'email: " + e.getMessage());
        }
    }
} 