package dev.coffeedev.second_project.support;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import javax.sql.DataSource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@Configuration
public class NeonDataSourceConfiguration {
    @Bean
    DataSource dataSource(@Value("${DATABASE_URL:}") String databaseUrl,
                          @Value("${JDBC_DATABASE_URL:}") String jdbcDatabaseUrl,
                          @Value("${NEON_DATABASE_USER:}") String configuredUser,
                          @Value("${NEON_DATABASE_PASSWORD:}") String configuredPassword) {
        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.postgresql.Driver");
        String url = !jdbcDatabaseUrl.isBlank() ? jdbcDatabaseUrl : databaseUrl;
        String username = configuredUser;
        String password = configuredPassword;
        if (url.isBlank()) url = "jdbc:postgresql://localhost:5432/task_manager";
        if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
            URI uri = URI.create(url);
            String[] credentials = uri.getUserInfo() == null ? new String[0] : uri.getUserInfo().split(":", 2);
            if (username.isBlank() && credentials.length > 0) username = decode(credentials[0]);
            if (password.isBlank() && credentials.length > 1) password = decode(credentials[1]);
            String path = uri.getRawPath() == null ? "" : uri.getRawPath();
            String query = uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery();
            url = "jdbc:postgresql://" + uri.getHost() + (uri.getPort() < 0 ? "" : ":" + uri.getPort()) + path + query;
        }
        dataSource.setUrl(url);
        if (!username.isBlank()) dataSource.setUsername(username);
        if (!password.isBlank()) dataSource.setPassword(password);
        return dataSource;
    }

    private static String decode(String value) { return URLDecoder.decode(value, StandardCharsets.UTF_8); }
}
