package com.example.librarymanagementsystem.security;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ApiSessionInterceptorTest {

    private final ApiSessionInterceptor interceptor = new ApiSessionInterceptor();

    @Test
    void rejectsApiRequestsWithoutAnAuthenticatedSession() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setServletPath("/api/books");
        MockHttpServletResponse response = new MockHttpServletResponse();

        assertFalse(interceptor.preHandle(request, response, new Object()));
        assertEquals(401, response.getStatus());
    }

    @Test
    void allowsStudentReadsButRejectsWrites() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setServletPath("/api/books");
        request.setMethod("GET");
        request.getSession().setAttribute(SessionIdentity.USERNAME_ATTRIBUTE, "student@example.com");
        request.getSession().setAttribute(SessionIdentity.ROLE_ATTRIBUTE, "student");

        assertTrue(interceptor.preHandle(request, new MockHttpServletResponse(), new Object()));

        request.setMethod("POST");
        MockHttpServletResponse response = new MockHttpServletResponse();
        assertFalse(interceptor.preHandle(request, response, new Object()));
        assertEquals(403, response.getStatus());

        request.setServletPath("/api/issues");
        assertFalse(interceptor.preHandle(request, new MockHttpServletResponse(), new Object()));
    }

    @Test
    void allowsStudentSubscriptionAndPaymentRequestsForControllerOwnershipChecks() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setServletPath("/api/payments");
        request.setMethod("POST");
        request.getSession().setAttribute(SessionIdentity.USERNAME_ATTRIBUTE, "student@example.com");
        request.getSession().setAttribute(SessionIdentity.ROLE_ATTRIBUTE, "student");

        assertTrue(interceptor.preHandle(request, new MockHttpServletResponse(), new Object()));

        request.setServletPath("/api/subscriptions");
        assertTrue(interceptor.preHandle(request, new MockHttpServletResponse(), new Object()));
    }

    @Test
    void allowsAuthenticatedAdministratorWrites() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setServletPath("/api/books");
        request.setMethod("POST");
        request.getSession().setAttribute(SessionIdentity.USERNAME_ATTRIBUTE, "admin");
        request.getSession().setAttribute(SessionIdentity.ROLE_ATTRIBUTE, "admin");

        assertTrue(interceptor.preHandle(request, new MockHttpServletResponse(), new Object()));
    }

    @Test
    void permitsPublicRegistrationWithoutCreatingASession() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setServletPath("/api/users/register");
        MockHttpServletResponse response = new MockHttpServletResponse();

        assertTrue(interceptor.preHandle(request, response, new Object()));
        assertEquals(200, response.getStatus());
    }
}
