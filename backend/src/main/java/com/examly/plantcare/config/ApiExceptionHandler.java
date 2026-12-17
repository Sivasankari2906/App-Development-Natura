package com.examly.plantcare.config;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

import javax.validation.ConstraintViolationException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Turns database constraint failures into client errors instead of 500s.
 * MySQL enforces column lengths, NOT NULL and UNIQUE strictly, so oversized or incomplete
 * input and racing duplicate inserts reach the database layer as DataIntegrityViolationException.
 */
@RestControllerAdvice
public class ApiExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> onIntegrity(DataIntegrityViolationException e, javax.servlet.http.HttpServletRequest req) {
        log.warn("Rejected request {} because of a database constraint: {}", req.getRequestURI(), e.getMostSpecificCause().getMessage());
        return isDuplicate(e)
                ? body(HttpStatus.CONFLICT, "That value already exists.", req)
                : body(HttpStatus.BAD_REQUEST, "Invalid data: a required field is missing or a value is too long or out of range.", req);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> onValidation(ConstraintViolationException e, javax.servlet.http.HttpServletRequest req) {
        return body(HttpStatus.BAD_REQUEST, "Invalid data: a required field is missing or a value is invalid.", req);
    }

    static boolean isDuplicate(Throwable e) {
        for (Throwable t = e; t != null; t = t.getCause() == t ? null : t.getCause()) {
            String m = t.getMessage() == null ? "" : t.getMessage().toLowerCase(Locale.ROOT);
            if (m.contains("duplicate entry") || m.contains("unique index") || m.contains("unique constraint")) {
                return true;
            }
        }
        return false;
    }

    private ResponseEntity<Map<String, Object>> body(HttpStatus status, String message, javax.servlet.http.HttpServletRequest req) {
        Map<String, Object> b = new LinkedHashMap<>();
        b.put("timestamp", java.time.Instant.now().toString());
        b.put("status", status.value());
        b.put("error", status.getReasonPhrase());
        b.put("message", message);
        b.put("path", req.getRequestURI());
        return ResponseEntity.status(status).body(b);
    }
}
