package com.gestionnotes.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class PasswordHashPrinter {
    @Bean
    public CommandLineRunner printPasswordHash() {
        return args -> {
            String password = "test123";
            String hash = new BCryptPasswordEncoder().encode(password);
            System.out.println("Hash BCrypt pour 'test123' : " + hash);
        };
    }
} 