package com.campusfind.infrastructure.storage;

import java.util.Locale;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/storage")
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "local", matchIfMissing = true)
public class LocalStorageController {

    private static final Set<String> PUBLIC_IMAGE_FOLDERS = Set.of("items", "lost-reports");
    private static final Pattern SAFE_SEGMENT_PATTERN = Pattern.compile("^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$");

    private final StorageService storageService;
    private final String configuredBucket;

    public LocalStorageController(
            StorageService storageService,
            @Value("${app.storage.bucket:found-items}") String configuredBucket) {
        this.storageService = storageService;
        this.configuredBucket = configuredBucket;
    }

    @GetMapping("/{bucket}/{folder}/{entityId}/{filename}")
    public ResponseEntity<byte[]> getPublicImage(
            @PathVariable String bucket,
            @PathVariable String folder,
            @PathVariable String entityId,
            @PathVariable String filename) {
        if (!configuredBucket.equals(bucket)
                || !PUBLIC_IMAGE_FOLDERS.contains(folder)
                || !isSafeSegment(entityId)
                || !isSafeSegment(filename)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Requested storage object not found");
        }

        String relativePath = folder + "/" + entityId + "/" + filename;
        byte[] content;
        try {
            content = storageService.download(bucket, relativePath);
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Requested storage object not found");
        }

        return ResponseEntity.ok()
                .contentType(resolveImageMediaType(filename))
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePublic())
                .body(content);
    }

    private static boolean isSafeSegment(String segment) {
        return segment != null
                && !segment.contains("..")
                && SAFE_SEGMENT_PATTERN.matcher(segment).matches();
    }

    private static MediaType resolveImageMediaType(String filename) {
        String lower = filename.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            return MediaType.IMAGE_JPEG;
        }
        if (lower.endsWith(".png")) {
            return MediaType.IMAGE_PNG;
        }
        if (lower.endsWith(".webp")) {
            return MediaType.valueOf("image/webp");
        }
        if (lower.endsWith(".gif")) {
            return MediaType.IMAGE_GIF;
        }
        return MediaType.APPLICATION_OCTET_STREAM;
    }
}
