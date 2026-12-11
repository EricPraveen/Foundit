package com.campusfind.infrastructure.storage;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class SupabaseStorageServiceTest {

    private HttpServer server;
    private String baseUrl;
    private final AtomicReference<Headers> lastHeaders = new AtomicReference<>();

    @BeforeEach
    void setUp() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/storage/v1/object/", exchange -> {
            lastHeaders.set(exchange.getRequestHeaders());
            byte[] response = "ok".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        server.start();
        baseUrl = "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @AfterEach
    void tearDown() {
        if (server != null) {
            server.stop(0);
        }
    }

    @Test
    @DisplayName("sb_secret_ key sends only apikey header and omits Authorization Bearer header")
    void uploadWithModernSecretKey_omitsBearerHeader() {
        SupabaseStorageService service = new SupabaseStorageService(baseUrl, "sb_secret_test123");

        StoredFile stored = service.upload("found-items", "items/1/a.png", new byte[] {1, 2, 3}, "image/png");

        Headers headers = lastHeaders.get();
        assertThat(headers.getFirst("apikey")).isEqualTo("sb_secret_test123");
        assertThat(headers.getFirst("Authorization")).isNull();
        assertThat(stored.publicUrl()).isEqualTo(baseUrl + "/storage/v1/object/public/found-items/items/1/a.png");
    }

    @Test
    @DisplayName("Legacy JWT service_role key sends both apikey and Authorization Bearer headers")
    void uploadWithLegacyJwtKey_includesBearerHeader() {
        SupabaseStorageService service = new SupabaseStorageService(baseUrl, "eyJhbGciOiJIUzI1NiJ9.legacy.jwt");

        service.upload("found-items", "items/1/b.png", new byte[] {4, 5, 6}, "image/png");

        Headers headers = lastHeaders.get();
        assertThat(headers.getFirst("apikey")).isEqualTo("eyJhbGciOiJIUzI1NiJ9.legacy.jwt");
        assertThat(headers.getFirst("Authorization")).isEqualTo("Bearer eyJhbGciOiJIUzI1NiJ9.legacy.jwt");
    }
}
