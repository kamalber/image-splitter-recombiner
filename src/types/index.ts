/**
 * Represents the cropping data for a rectangular region of an image
 */
export interface CropData {
  /** X-coordinate of the top-left corner */
  x: number;
  /** Y-coordinate of the top-left corner */
  y: number;
  /** Width of the cropped region */
  width: number;
  /** Height of the cropped region */
  height: number;
}

/**
 * Represents a single split part of an image with its metadata
 */
export interface ImagePart {
  /** Unique identifier for this image part */
  id: string;
  /** Blob URL for displaying the cropped image */
  blobUrl: string;
  /** Metadata about the crop region */
  cropData: CropData;
  /** Canvas element containing the cropped image (used for recombination) */
  canvas: HTMLCanvasElement;
}

/**
 * Represents the original uploaded image with its metadata
 */
export interface OriginalImage {
  /** The original file object */
  file: File;
  /** Data URL for displaying the image */
  dataUrl: string;
  /** Width of the original image in pixels */
  width: number;
  /** Height of the original image in pixels */
  height: number;
}

/**
 * Configuration constants for image processing
 */
export const IMAGE_CONFIG = {
  /** Maximum file size in bytes (10MB) */
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  /** Accepted image MIME types */
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  /** Minimum size for a split part as percentage of total dimension */
  MIN_PART_SIZE_PERCENT: 0.15,
  /** Number of parts to split the image into */
  NUM_PARTS: 3,
  /** Maximum dimension (width or height) in pixels to prevent canvas size issues */
  MAX_DIMENSION: 4096,
  /** Maximum total pixels (width * height) to prevent memory issues */
  MAX_PIXELS: 16_000_000, // ~4000x4000
} as const;
