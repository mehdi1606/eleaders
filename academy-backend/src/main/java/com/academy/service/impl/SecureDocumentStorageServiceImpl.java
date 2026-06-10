package com.academy.service.impl;

import com.academy.exception.BadRequestException;
import com.academy.exception.ResourceNotFoundException;
import com.academy.service.SecureDocumentStorageService;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.FilenameUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * Secure, validating file store for student documents.
 *
 * Defense in depth:
 *  - whitelist of extensions AND declared content types (PDF / JPG / PNG only),
 *  - magic-byte sniffing so a renamed executable can't pass as a PDF/image,
 *  - random UUID filenames (no caller-controlled names on disk),
 *  - all reads/writes confined to the configured base dir (path-traversal proof),
 *  - stored OUTSIDE the public uploads dir, so files are never served statically.
 */
@Slf4j
@Service
public class SecureDocumentStorageServiceImpl implements SecureDocumentStorageService {

    @Value("${app.documents.secure-dir:./secure-documents}")
    private String secureDir;

    @Value("${app.documents.max-size:10485760}") // 10 MB
    private long maxSize;

    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList("pdf", "jpg", "jpeg", "png");
    private static final List<String> ALLOWED_CONTENT_TYPES =
            Arrays.asList("application/pdf", "image/jpeg", "image/jpg", "image/png");

    private Path baseDir() {
        return Paths.get(secureDir).toAbsolutePath().normalize();
    }

    @Override
    public String store(MultipartFile file, String subDirectory) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        if (file.getSize() > maxSize) {
            throw new BadRequestException("File exceeds the maximum allowed size (" + (maxSize / (1024 * 1024)) + " MB)");
        }

        String extension = FilenameUtils.getExtension(file.getOriginalFilename());
        extension = extension == null ? "" : extension.toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("File type not allowed. Accepted: PDF, JPG, PNG");
        }

        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BadRequestException("Invalid content type. Accepted: PDF, JPG, PNG");
        }

        byte[] head = readHead(file);
        if (!magicMatches(head, extension)) {
            throw new BadRequestException("File content does not match its type");
        }

        // Confine the sub-directory to a single safe path segment.
        String safeSub = sanitizeSegment(subDirectory);
        String newFilename = UUID.randomUUID() + "." + extension;

        Path targetDir = baseDir().resolve(safeSub).normalize();
        if (!targetDir.startsWith(baseDir())) {
            throw new BadRequestException("Invalid storage path");
        }

        try {
            Files.createDirectories(targetDir);
            Path target = targetDir.resolve(newFilename).normalize();
            if (!target.startsWith(baseDir())) {
                throw new BadRequestException("Invalid storage path");
            }
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            String relativePath = safeSub + "/" + newFilename;
            log.info("Secure document stored: {}", relativePath);
            return relativePath;
        } catch (IOException e) {
            log.error("Failed to store secure document: {}", e.getMessage());
            throw new BadRequestException("Failed to store file");
        }
    }

    @Override
    public Resource loadAsResource(String relativePath) {
        Path target = baseDir().resolve(relativePath).normalize();
        if (!target.startsWith(baseDir())) {
            throw new BadRequestException("Invalid file path");
        }
        if (!Files.exists(target) || !Files.isReadable(target)) {
            throw new ResourceNotFoundException("Document not found");
        }
        try {
            Resource resource = new UrlResource(target.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Document not found");
            }
            return resource;
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Document not found");
        }
    }

    @Override
    public void delete(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            return;
        }
        try {
            Path target = baseDir().resolve(relativePath).normalize();
            if (target.startsWith(baseDir())) {
                Files.deleteIfExists(target);
            }
        } catch (IOException e) {
            log.warn("Failed to delete secure document {}: {}", relativePath, e.getMessage());
        }
    }

    // ── helpers ─────────────────────────────────────────────────────────────

    private byte[] readHead(MultipartFile file) {
        try (InputStream in = file.getInputStream()) {
            byte[] buf = new byte[8];
            int read = in.read(buf);
            return read <= 0 ? new byte[0] : Arrays.copyOf(buf, read);
        } catch (IOException e) {
            throw new BadRequestException("Could not read file");
        }
    }

    private boolean magicMatches(byte[] head, String extension) {
        if (head.length < 4) return false;
        switch (extension) {
            case "pdf":
                return head[0] == 0x25 && head[1] == 0x50 && head[2] == 0x44 && head[3] == 0x46; // %PDF
            case "jpg":
            case "jpeg":
                return (head[0] & 0xFF) == 0xFF && (head[1] & 0xFF) == 0xD8 && (head[2] & 0xFF) == 0xFF;
            case "png":
                return (head[0] & 0xFF) == 0x89 && head[1] == 0x50 && head[2] == 0x4E && head[3] == 0x47; // .PNG
            default:
                return false;
        }
    }

    /** Allow only a single [a-zA-Z0-9_-] path segment; reject traversal / separators. */
    private String sanitizeSegment(String segment) {
        if (segment == null || segment.isBlank()) {
            return "misc";
        }
        String cleaned = segment.replaceAll("[^a-zA-Z0-9_-]", "");
        return cleaned.isBlank() ? "misc" : cleaned;
    }
}
