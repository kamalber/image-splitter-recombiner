import { useState, useEffect, useRef } from 'react';
import { ImagePart, OriginalImage } from '../types';
import { cropImageToCanvas, canvasToBlobUrl } from '../utils/imageUtils';
import { generateRandomSplits } from '../utils/splitAlgorithm';

interface UseImageSplitterResult {
  parts: ImagePart[];
  error: string | null;
  isLoading: boolean;
}

/**
 * Custom hook for splitting an image into multiple parts
 * Handles the entire splitting process including canvas operations and blob URL generation
 *
 * @param originalImage - The image to split (null if no image loaded)
 * @param onPartsGenerated - Callback to track blob URLs for cleanup
 * @returns Object containing parts array, error state, and loading state
 *
 */
export const useImageSplitter = (
  originalImage: OriginalImage | null,
  onPartsGenerated?: (urls: string[]) => void
): UseImageSplitterResult => {
  const [parts, setParts] = useState<ImagePart[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Track the current processing to avoid duplicate processing
  const processingRef = useRef(false);
  const currentImageRef = useRef<string | null>(null);

  useEffect(() => {
    // Early return if no image or already processing same image
    if (!originalImage) {
      setParts([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    // Avoid reprocessing the same image
    if (currentImageRef.current === originalImage.dataUrl) {
      return;
    }

    // Avoid concurrent processing
    if (processingRef.current) {
      return;
    }

    /**
     * Performs the image splitting operation
     */
    const splitImage = async () => {
      processingRef.current = true;
      currentImageRef.current = originalImage.dataUrl;
      setIsLoading(true);
      setError(null);
      setParts([]);

      try {
        // Create an Image element from the data URL
        const img = new Image();

        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Failed to load image for splitting'));
          img.src = originalImage.dataUrl;
        });

        // Generate random split positions
        const cropDataArray = generateRandomSplits(originalImage.width, originalImage.height);

        // Create ImagePart objects for each split region
        const partsPromises = cropDataArray.map(async (cropData, index) => {
          // Crop the image to a canvas
          const canvas = cropImageToCanvas(img, cropData);

          // Convert canvas to blob URL
          const blobUrl = await canvasToBlobUrl(canvas);

          const imagePart: ImagePart = {
            id: `part-${Date.now()}-${index}`, // Unique ID with timestamp
            blobUrl,
            cropData,
            canvas, // Keep the canvas for later recombination
          };

          return imagePart;
        });

        // Wait for all parts to be processed
        const newParts = await Promise.all(partsPromises);

        // Track blob URLs for cleanup
        if (onPartsGenerated) {
          const urls = newParts.map(part => part.blobUrl);
          onPartsGenerated(urls);
        }

        setParts(newParts);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to split image';
        setError(errorMessage);
        setParts([]);
      } finally {
        setIsLoading(false);
        processingRef.current = false;
      }
    };

    splitImage();
  }, [originalImage, onPartsGenerated]);

  return { parts, error, isLoading };
};
