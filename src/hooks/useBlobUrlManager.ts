import { useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for managing blob URLs with automatic cleanup
 * Prevents memory leaks by tracking and revoking all blob URLs
 *
 * @returns Object with methods to track and cleanup blob URLs
 *
 */
export const useBlobUrlManager = () => {
  // Use Set for O(1) lookup and automatic deduplication
  const blobUrlsRef = useRef<Set<string>>(new Set());

  /**
   * Tracks a single blob URL for cleanup
   */
  const trackBlobUrl = useCallback((url: string) => {
    if (url && url.startsWith('blob:')) {
      blobUrlsRef.current.add(url);
    }
  }, []);

  /**
   * Tracks multiple blob URLs for cleanup
   */
  const trackBlobUrls = useCallback((urls: string[]) => {
    urls.forEach(url => {
      if (url && url.startsWith('blob:')) {
        blobUrlsRef.current.add(url);
      }
    });
  }, []);

  /**
   * Cleans up all tracked blob URLs
   */
  const cleanupAll = useCallback(() => {
    blobUrlsRef.current.forEach(url => {
      try {
        URL.revokeObjectURL(url);
      } catch (error) {
        // Silently handle errors (URL might already be revoked)
        console.warn('Failed to revoke blob URL:', url, error);
      }
    });
    blobUrlsRef.current.clear();
  }, []);

  /**
   * Removes a specific URL from tracking and revokes it
   */
  const removeBlobUrl = useCallback((url: string) => {
    if (blobUrlsRef.current.has(url)) {
      try {
        URL.revokeObjectURL(url);
      } catch (error) {
        console.warn('Failed to revoke blob URL:', url, error);
      }
      blobUrlsRef.current.delete(url);
    }
  }, []);

  /**
   * Gets the count of currently tracked URLs (for debugging)
   */
  const getTrackedCount = useCallback(() => {
    return blobUrlsRef.current.size;
  }, []);

  // Cleanup all blob URLs on unmount
  useEffect(() => {
    return () => {
      cleanupAll();
    };
  }, [cleanupAll]);

  return {
    trackBlobUrl,
    trackBlobUrls,
    removeBlobUrl,
    cleanupAll,
    getTrackedCount,
  };
};
