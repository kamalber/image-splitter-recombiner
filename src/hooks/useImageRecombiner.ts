import { useState, useEffect, useRef } from 'react';
import { ImagePart } from '../types';
import { createCanvas, canvasToBlobUrl } from '../utils/imageUtils';

interface UseImageRecombinerResult {
  recombinedUrl: string | null;
  error: string | null;
  isLoading: boolean;
}

/**
 * Custom hook for recombining split image parts back into a single image
 * Ensures pixel-perfect alignment by placing each part at its original position
 *
 * @param parts - Array of image parts to recombine
 * @param originalWidth - Width of the original image
 * @param originalHeight - Height of the original image
 * @param onUrlGenerated - Callback to track blob URL for cleanup
 * @returns Object containing recombined URL, error state, and loading state
 *
 */
export const useImageRecombiner = (
  parts: ImagePart[],
  originalWidth: number,
  originalHeight: number,
  onUrlGenerated?: (url: string) => void
): UseImageRecombinerResult => {
  const [recombinedUrl, setRecombinedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Track processing state to avoid duplicates
  const processingRef = useRef(false);
  const partsHashRef = useRef<string>('');

  useEffect(() => {
    // Early return if no parts
    if (parts.length === 0) {
      setRecombinedUrl(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    // Create a hash of current parts to detect changes
    const currentHash = parts.map(p => p.id).join(',');

    // Avoid reprocessing the same parts
    if (partsHashRef.current === currentHash) {
      return;
    }

    // Avoid concurrent processing
    if (processingRef.current) {
      return;
    }

    /**
     * Performs the image recombination operation
     */
    const recombineImage = async () => {
      processingRef.current = true;
      partsHashRef.current = currentHash;
      setIsLoading(true);
      setError(null);

      try {
        // Create a new canvas with original image dimensions
        const { canvas, ctx } = createCanvas(originalWidth, originalHeight);

        // Draw each part at its original position
        parts.forEach((part) => {
          const { x, y } = part.cropData;

          // Draw the part's canvas onto the main canvas at its original position
          ctx.drawImage(
            part.canvas,
            x, // Destination x
            y  // Destination y
          );
        });

        // Convert the recombined canvas to a blob URL
        const blobUrl = await canvasToBlobUrl(canvas);

        // Track blob URL for cleanup
        if (onUrlGenerated) {
          onUrlGenerated(blobUrl);
        }

        setRecombinedUrl(blobUrl);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to recombine image';
        setError(errorMessage);
        setRecombinedUrl(null);
      } finally {
        setIsLoading(false);
        processingRef.current = false;
      }
    };

    recombineImage();
  }, [parts, originalWidth, originalHeight, onUrlGenerated]);

  return { recombinedUrl, error, isLoading };
};
