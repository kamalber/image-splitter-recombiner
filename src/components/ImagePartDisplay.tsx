import React from 'react';
import { ImagePart } from '../types';

interface ImagePartDisplayProps {
  /** The image part to display */
  part: ImagePart;
  /** Index of the part (for display purposes) */
  index: number;
}

/**
 * ImagePartDisplay Component
 * Displays a single split image part with its metadata
 *
 * @component
 */
export const ImagePartDisplay: React.FC<ImagePartDisplayProps> = ({ part, index }) => {
  const { blobUrl, cropData } = part;

  return (
    <div className="image-part-display">
      <div className="part-header">
        <h3>Part {index + 1}</h3>
      </div>

      <div className="part-image-container">
        <img
          src={blobUrl}
          alt={`Split part ${index + 1}`}
          className="part-image"
        />
      </div>

      <div className="part-metadata">
        <div className="metadata-row">
          <span className="metadata-label">Position:</span>
          <span className="metadata-value">
            x: {cropData.x}px, y: {cropData.y}px
          </span>
        </div>

        <div className="metadata-row">
          <span className="metadata-label">Dimensions:</span>
          <span className="metadata-value">
            {cropData.width} × {cropData.height}px
          </span>
        </div>

        <div className="metadata-row-full">
          <span className="metadata-label">Blob URL:</span>
          <div className="blob-url-display" title="Click to select full URL">
            {blobUrl}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ImagePartsGridProps {
  /** Array of image parts to display */
  parts: ImagePart[];
}

/**
 * ImagePartsGrid Component
 * Displays all split parts in a grid layout
 *
 * @component
 * @example
 * <ImagePartsGrid parts={imageParts} />
 */
export const ImagePartsGrid: React.FC<ImagePartsGridProps> = ({ parts }) => {
  return (
    <div className="image-parts-section">
      <h2>Split Parts</h2>
      <div className="parts-grid">
        {parts.map((part, index) => (
          <ImagePartDisplay key={part.id} part={part} index={index} />
        ))}
      </div>
    </div>
  );
};
