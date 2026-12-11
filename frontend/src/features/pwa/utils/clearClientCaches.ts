/**
 * Clears runtime browser caches that could hold dynamic resources upon user logout,
 * while preserving public font assets and static precache bundles.
 */
export async function clearUserRuntimeCaches(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return;
  }

  try {
    const cacheNames = await window.caches.keys();
    await Promise.all(
      cacheNames
        .filter(
          (name) =>
            !name.startsWith('workbox-precache') &&
            !name.startsWith('campusfind-google-fonts')
        )
        .map((name) => window.caches.delete(name))
    );
  } catch {
    // Ignore CacheStorage restrictions in unsupported or insecure contexts
  }
}
