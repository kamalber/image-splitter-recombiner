import { useEffect, useState } from 'react';
import { ImagePart, OriginalImage } from '../types';
import { cropImageToCanvas, canvasToBlobUrl } from '../utils/imageUtils';
import { generateRandomSplits } from '../utils/splitAlgorithm';

interface ImageSplitterProps {
  /** The original image to split */
  originalImage: OriginalImage;
  /** Callback function when splitting is complete */
  onSplitComplete: (parts: ImagePart[]) => void;
  /** Callback function when an error occurs */
  onError: (error: string) => void;
}

/**
 * ImageSplitter Component
 * Takes an original image and splits it into 3 random rectangular parts
 * This component handles the logic but doesn't render anything itself
 *
 * @component
 */
export const ImageSplitter: React.FC<ImageSplitterProps> = ({
  originalImage,
  onSplitComplete,
  onError,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    /**
     * Performs the image splitting operation
     */
    const splitImage = async () => {
      if (isProcessing) return;

      setIsProcessing(true);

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
            id: `part-${index + 1}`,
            blobUrl,
            cropData,
            canvas, // Keep the canvas for later recombination
          };

          return imagePart;
        });

        // Wait for all parts to be processed
        const parts = await Promise.all(partsPromises);

        onSplitComplete(parts);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to split image';
        onError(errorMessage);
      } finally {
        setIsProcessing(false);
      }
    };

    splitImage();
  }, [originalImage, onSplitComplete, onError, isProcessing]);

  // This component doesn't render anything itself
  return null;
};
