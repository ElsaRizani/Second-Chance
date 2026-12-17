package com.example.demo.config;

import java.util.List;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http,
                        SecurityContextRepository securityContextRepository,
                        CsrfTokenRepository csrfTokenRepository,
                        SessionAuthenticationStrategy sessionAuthenticationStrategy) throws Exception {
                http
                                .cors(cors -> {
                                })
                                // Webhook i stripe nuk ka token CSRF ,mbrohet me nenshkrimin e Stripe
                                // (StripeGateway.verifyWebhook)
                                .csrf(csrf -> csrf.csrfTokenRepository(csrfTokenRepository)
                                                .ignoringRequestMatchers("/api/payments/stripe/webhook"))
                                .authorizeHttpRequests(authorize -> authorize
                                                .requestMatchers(HttpMethod.GET, "/api/auth/csrf").permitAll()
                                                .requestMatchers(HttpMethod.POST, "/api/auth/login",
                                                                "/api/citizens/register")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/dogs", "/api/dogs/**")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.POST, "/api/stray-reports").permitAll()
                                                .requestMatchers(HttpMethod.POST, "/api/stray-reports/with-photo")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                                                // Stripe nuk logohet si user andaj i duhet ky nenshkrimi
                                                .requestMatchers(HttpMethod.POST, "/api/payments/stripe/webhook")
                                                .permitAll()
                                                .requestMatchers("/uploads/**").permitAll()
                                                .anyRequest().authenticated())
                                .formLogin(AbstractHttpConfigurer::disable)
                                .httpBasic(AbstractHttpConfigurer::disable)
                                .securityContext(
                                                context -> context.securityContextRepository(securityContextRepository))
                                .sessionManagement(session -> session
                                                .sessionAuthenticationStrategy(sessionAuthenticationStrategy))
                                .exceptionHandling(exceptions -> exceptions
                                                .authenticationEntryPoint((request, response, exception) -> response
                                                                .sendError(HttpServletResponse.SC_UNAUTHORIZED)))
                                .logout(logout -> logout
                                                .logoutUrl("/api/auth/logout")
                                                .logoutSuccessHandler((request, response, authentication) -> response
                                                                .setStatus(HttpServletResponse.SC_NO_CONTENT)));

                return http.build();
        }

        @Bean
        public AuthenticationManager authenticationManager(
                        AuthenticationConfiguration authenticationConfiguration) throws Exception {
                return authenticationConfiguration.getAuthenticationManager();
        }

        @Bean
        public SecurityContextRepository securityContextRepository() {
                return new HttpSessionSecurityContextRepository();
        }

        @Bean
        public CsrfTokenRepository csrfTokenRepository() {
                return CookieCsrfTokenRepository.withHttpOnlyFalse();
        }

        @Bean
        public SessionAuthenticationStrategy sessionAuthenticationStrategy(
                        CsrfTokenRepository csrfTokenRepository) {
                return new CompositeSessionAuthenticationStrategy(List.of(
                                new ChangeSessionIdAuthenticationStrategy(),
                                new CsrfAuthenticationStrategy(csrfTokenRepository)));
        }
}