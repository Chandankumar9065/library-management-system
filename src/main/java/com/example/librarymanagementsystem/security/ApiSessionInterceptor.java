package com.example.librarymanagementsystem.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.util.Set;

@Component
public class ApiSessionInterceptor implements HandlerInterceptor {

    private static final Set<String> PUBLIC_ENDPOINTS = Set.of(
            "/api/users/login",
            "/api/users/register",
            "/api/users/change-password",
            "/api/users/logout"
    );
    private static final Set<String> STUDENT_REQUEST_ENDPOINTS = Set.of(
            "/api/payments",
            "/api/subscriptions"
    );

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler
    ) throws IOException {
        if (PUBLIC_ENDPOINTS.contains(request.getServletPath())) {
            return true;
        }

        HttpSession session = request.getSession(false);
        if (SessionIdentity.username(session) == null) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "Authentication required.");
            return false;
        }

        boolean studentRequest = "POST".equalsIgnoreCase(request.getMethod())
                && STUDENT_REQUEST_ENDPOINTS.contains(request.getServletPath());
        if (!"GET".equalsIgnoreCase(request.getMethod())
                && !SessionIdentity.isAdmin(session)
                && !studentRequest) {
            writeError(response, HttpServletResponse.SC_FORBIDDEN, "Administrator access required.");
            return false;
        }

        return true;
    }

    private void writeError(HttpServletResponse response, int status, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"message\":\"" + message + "\"}");
    }
}
