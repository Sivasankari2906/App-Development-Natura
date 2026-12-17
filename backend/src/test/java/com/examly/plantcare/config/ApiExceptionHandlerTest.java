package com.examly.plantcare.config;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.sql.SQLException;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;

/** MySQL rejects oversized, missing and duplicate values with constraint errors; clients must see 4xx, not 500. */
class ApiExceptionHandlerTest {
    private final ApiExceptionHandler handler = new ApiExceptionHandler();
    private final MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/plants");

    @Test
    void dataTooLongIsBadRequest() {
        var e = new DataIntegrityViolationException("could not execute statement",
                new SQLException("Data too long for column 'nickname' at row 1"));
        ResponseEntity<?> r = handler.onIntegrity(e, req);
        assertEquals(400, r.getStatusCodeValue());
    }

    @Test
    void duplicateKeyIsConflict() {
        var e = new DataIntegrityViolationException("could not execute statement",
                new SQLException("Duplicate entry 'alice' for key 'users.UK_username'"));
        assertEquals(409, handler.onIntegrity(e, req).getStatusCodeValue());
    }

    @Test
    void h2UniqueIndexIsConflict() {
        var e = new DataIntegrityViolationException("x", new SQLException("Unique index or primary key violation"));
        assertEquals(409, handler.onIntegrity(e, req).getStatusCodeValue());
    }

    @Test
    void errorBodyDoesNotLeakSql() {
        var e = new DataIntegrityViolationException("could not execute statement; SQL [insert into plants]",
                new SQLException("Data too long for column 'nickname'"));
        String text = String.valueOf(handler.onIntegrity(e, req).getBody());
        assertEquals(false, text.contains("insert into"));
    }
}
