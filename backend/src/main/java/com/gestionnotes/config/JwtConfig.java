package com.gestionnotes.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.security.Key;
import java.util.Base64;
import java.util.Collections;
import java.util.Date;

@Slf4j
@Configuration
public class JwtConfig {
    private final UserDetailsService userDetailsService;

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private Long expiration;

    private Key key;

    public JwtConfig(@Qualifier("customUserDetailsService") UserDetailsService userDetailsService) {
        this.userDetailsService = userDetailsService;
    }

    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(Base64.getDecoder().decode(secret));
        log.debug("Filter 'jwtAuthenticationFilter' configured for use");
    }

    public String createToken(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        Date now = new Date();
        Date validity = new Date(now.getTime() + expiration);

        String role = userDetails.getAuthorities().stream()
                .findFirst()
                .map(authority -> authority.getAuthority())
                .orElse("ROLE_USER");

        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim("role", role)
                .setIssuedAt(now)
                .setExpiration(validity)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public Authentication getAuthentication(String token) {
        try {
            log.debug("Getting authentication from token...");
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            String username = claims.getSubject();
            String role = claims.get("role", String.class);
            log.debug("Token claims - username: {}, role: {}", username, role);

            if (username != null && role != null) {
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                log.debug("User details loaded: {}", userDetails.getUsername());
                return new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        Collections.singletonList(new SimpleGrantedAuthority(role))
                );
            } else {
                log.error("Missing username or role in token claims");
            }
        } catch (Exception e) {
            log.error("Error getting authentication from token: {}", e.getMessage(), e);
        }
        return null;
    }

    public boolean validateToken(String token) {
        try {
            log.debug("Validating token...");
            Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token);
            log.debug("Token is valid");
            return true;
        } catch (Exception e) {
            log.error("Invalid JWT token: {}", e.getMessage());
            return false;
        }
    }

    public String resolveToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        log.debug("Authorization header: {}", bearerToken != null ? bearerToken.substring(0, 20) + "..." : "null");
        
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            log.debug("Extracted token: {}", token.substring(0, 20) + "...");
            return token;
        }
        log.debug("No valid Bearer token found in Authorization header");
        return null;
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter();
    }

    public class JwtAuthenticationFilter extends OncePerRequestFilter {
        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
                throws ServletException, java.io.IOException {
            try {
                String token = resolveToken(request);
                log.debug("Token from request: {}", token != null ? token.substring(0, 20) + "..." : "null");

                if (token != null) {
                    log.debug("Validating token...");
                    if (validateToken(token)) {
                        log.debug("Token is valid, getting authentication...");
                        Authentication auth = getAuthentication(token);
                        if (auth != null) {
                            log.debug("Setting authentication in SecurityContext for user: {}", auth.getName());
                            SecurityContextHolder.getContext().setAuthentication(auth);
                        } else {
                            log.error("Authentication is null after token validation");
                        }
                    } else {
                        log.error("Token validation failed");
                    }
                } else {
                    log.debug("No token found in request");
                }
            } catch (Exception e) {
                log.error("Cannot set user authentication: {}", e.getMessage(), e);
                SecurityContextHolder.clearContext();
            }

            filterChain.doFilter(request, response);
        }

        @Override
        protected boolean shouldNotFilter(HttpServletRequest request) {
            String path = request.getServletPath();
            log.debug("Checking path for JWT filter: {}", path);
            boolean shouldNotFilter = path.startsWith("/auth/") || 
                                    path.startsWith("/public/") ||
                                    path.equals("/error");
            if (shouldNotFilter) {
                log.debug("Path {} excluded from JWT filter", path);
            } else {
                log.debug("Path {} will be processed by JWT filter", path);
            }
            return shouldNotFilter;
        }
    }
} 