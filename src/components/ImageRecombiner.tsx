import React, { useEffect, useState } from 'react';
import { ImagePart } from '../types';
import { createCanvas, canvasToBlobUrl } from '../utils/imageUtils';

interface ImageRecombinerProps {
  /** Array of image parts to recombine */
  parts: ImagePart[];
  /** Width of the original image */
  originalWidth: number;
  /** Height of the original image */
  originalHeight: number;
  /** Callback function when recombination is complete */
  onRecombineComplete: (blobUrl: string) => void;
  /** Callback function when an error occurs */
  onError: (error: string) => void;
}

/**
 * ImageRecombiner Component
 * Takes split image parts and recombines them back into a single image
 * Ensures pixel-perfect alignment by placing each part at its original position
 *
 * @component
 */
export const ImageRecombiner: React.FC<ImageRecombinerProps> = ({
  parts,
  originalWidth,
  originalHeight,
  onRecombineComplete,
  onError,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    /**
     * Performs the image recombination operation
     * Creates a new canvas matching original dimensions and draws each part
     * at its original position to ensure perfect alignment
     */
    const recombineImage = async () => {
      if (isProcessing || parts.length === 0) return;

      setIsProcessing(true);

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

        onRecombineComplete(blobUrl);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to recombine image';
        onError(errorMessage);
      } finally {
        setIsProcessing(false);
      }
    };

    recombineImage();
  }, [parts, originalWidth, originalHeight, onRecombineComplete, onError, isProcessing]);

  // This component doesn't render anything itself
  return null;
};

interface RecombinedImageDisplayProps {
  /** Blob URL of the recombined image */
  blobUrl: string;
  /** Width of the original image */
  width: number;
  /** Height of the original image */
  height: number;
}

/**
 * RecombinedImageDisplay Component
 * Displays the final recombined image with its metadata
 *
 * @component
 */
export const RecombinedImageDisplay: React.FC<RecombinedImageDisplayProps> = ({
  blobUrl,
  width,
  height,
}) => {
  return (
    <div className="recombined-image-section">
      <h2>Recombined Image</h2>

      <div className="recombined-image-container">
        <img
          src={blobUrl}
          alt="Recombined image"
          className="recombined-image"
        />
      </div>

      <div className="recombined-metadata">
        <div className="metadata-row">
          <span className="metadata-label">Dimensions:</span>
          <span className="metadata-value">
            {width} × {height}px
          </span>
        </div>

        <div className="metadata-row-full">
          <span className="metadata-label">Blob URL:</span>
          <div className="blob-url-display" title="Click to select full URL">
            {blobUrl}
          </div>
        </div>

        <div className="success-message">
          ✓ Image successfully recombined from 3 parts
        </div>
      </div>
    </div>
  );
};
