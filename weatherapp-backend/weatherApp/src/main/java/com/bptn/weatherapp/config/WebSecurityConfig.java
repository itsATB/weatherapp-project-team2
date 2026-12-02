
package com.bptn.weatherapp.config;

import org.springframework.boot.security.autoconfigure.web.servlet.PathRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.bptn.weatherapp.filter.CustomAuthEntryPoint;
import com.bptn.weatherapp.filter.JwtAuthorizationFilter;
import com.bptn.weatherapp.provider.ResourceProvider;

import static org.springframework.security.config.Customizer.withDefaults;

@EnableAsync
@Configuration
@EnableWebSecurity
public class WebSecurityConfig {

    private final ResourceProvider provider;
    private final JwtAuthorizationFilter jwtAuthorizationFilter;
    private final CustomAuthEntryPoint customAuthEntryPoint;

    public WebSecurityConfig(ResourceProvider provider,
                             JwtAuthorizationFilter jwtAuthorizationFilter,
                             CustomAuthEntryPoint customAuthEntryPoint) {
        this.provider = provider;
        this.jwtAuthorizationFilter = jwtAuthorizationFilter;
        this.customAuthEntryPoint = customAuthEntryPoint;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    AuthenticationManager authenticationManager(
            AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http.sessionManagement((session) ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests((requests) ->
                        requests.requestMatchers(PathRequest.toH2Console()).permitAll()
                                .requestMatchers(this.provider.getJwtExcludedUrls()).permitAll()
                                .anyRequest().authenticated())
                .exceptionHandling((handler) ->
                        handler.authenticationEntryPoint(this.customAuthEntryPoint))
                .addFilterBefore(this.jwtAuthorizationFilter,
                        UsernamePasswordAuthenticationFilter.class)
                .headers((headers) -> headers.frameOptions((frame) -> frame.sameOrigin()))
                .cors(withDefaults())
                .csrf((csrf) -> csrf.disable());

        return http.build();
    }
}
