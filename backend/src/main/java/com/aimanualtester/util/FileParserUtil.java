package com.aimanualtester.util;

import com.aimanualtester.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

@Component
@Slf4j
public class FileParserUtil {

    private static final List<String> SUPPORTED_TYPES = List.of(
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/msword",
            "text/plain"
    );

    public String extractText(MultipartFile file) throws IOException {
        String contentType = file.getContentType();
        String originalFilename = file.getOriginalFilename() != null
                ? file.getOriginalFilename().toLowerCase() : "";

        if (contentType != null && contentType.contains("pdf") || originalFilename.endsWith(".pdf")) {
            return extractFromPdf(file);
        } else if ((contentType != null && contentType.contains("word")) || originalFilename.endsWith(".docx") || originalFilename.endsWith(".doc")) {
            return extractFromDocx(file);
        } else if (contentType != null && contentType.contains("text")) {
            return new String(file.getBytes());
        } else {
            throw new BadRequestException("Unsupported file type. Please upload PDF, DOCX, or TXT files.");
        }
    }

    private String extractFromPdf(MultipartFile file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            if (text == null || text.isBlank()) {
                throw new BadRequestException("Could not extract text from PDF. The file may be scanned/image-based.");
            }
            return text.trim();
        } catch (IOException e) {
            log.error("Failed to parse PDF: {}", e.getMessage());
            throw new BadRequestException("Failed to read PDF file: " + e.getMessage());
        }
    }

    private String extractFromDocx(MultipartFile file) throws IOException {
        try (InputStream is = file.getInputStream();
             XWPFDocument document = new XWPFDocument(is)) {
            StringBuilder sb = new StringBuilder();
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                String text = paragraph.getText();
                if (text != null && !text.isBlank()) {
                    sb.append(text).append("\n");
                }
            }
            // Also extract tables
            document.getTables().forEach(table ->
                table.getRows().forEach(row ->
                    row.getTableCells().forEach(cell -> {
                        cell.getParagraphs().forEach(p -> {
                            if (!p.getText().isBlank()) {
                                sb.append(p.getText()).append("\t");
                            }
                        });
                        sb.append("\n");
                    })
                )
            );
            String result = sb.toString().trim();
            if (result.isBlank()) {
                throw new BadRequestException("Could not extract text from DOCX file.");
            }
            return result;
        } catch (IOException e) {
            log.error("Failed to parse DOCX: {}", e.getMessage());
            throw new BadRequestException("Failed to read DOCX file: " + e.getMessage());
        }
    }
}
