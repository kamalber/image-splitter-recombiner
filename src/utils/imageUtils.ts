import { CropData, IMAGE_CONFIG } from '../types';

/**
 * Validates if a file is an acceptable image type and size
 * @param file - The file to validate
 * @returns Error message if invalid, null if valid
 */
export const validateImageFile = (file: File): string | null => {
  if (!IMAGE_CONFIG.ACCEPTED_TYPES.includes(file.type as typeof IMAGE_CONFIG.ACCEPTED_TYPES[number])) {
    return `Invalid file type. Please upload one of: ${IMAGE_CONFIG.ACCEPTED_TYPES.join(', ')}`;
  }

  if (file.size > IMAGE_CONFIG.MAX_FILE_SIZE) {
    const maxSizeMB = IMAGE_CONFIG.MAX_FILE_SIZE / (1024 * 1024);
    return `File size exceeds ${maxSizeMB}MB limit`;
  }

  return null;
};

/**
 * Validates image dimensions to prevent canvas size and memory issues
 * @param width - Width of the image in pixels
 * @param height - Height of the image in pixels
 * @returns Error message if invalid, null if valid
 */
export const validateImageDimensions = (width: number, height: number): string | null => {
  if (width > IMAGE_CONFIG.MAX_DIMENSION || height > IMAGE_CONFIG.MAX_DIMENSION) {
    return `Image dimensions must not exceed ${IMAGE_CONFIG.MAX_DIMENSION}px. Your image: ${width}×${height}px`;
  }

  const totalPixels = width * height;
  if (totalPixels > IMAGE_CONFIG.MAX_PIXELS) {
    const maxMegapixels = (IMAGE_CONFIG.MAX_PIXELS / 1_000_000).toFixed(1);
    const imageMegapixels = (totalPixels / 1_000_000).toFixed(1);
    return `Image is too large (${imageMegapixels}MP). Maximum: ${maxMegapixels}MP`;
  }

  if (width < 10 || height < 10) {
    return 'Image is too small. Minimum dimensions: 10×10px';
  }

  return null;
};

/**
 * Loads an image file and returns its data URL and dimensions
 * @param file - The image file to load
 * @returns Promise resolving to data URL, width, and height
 */
export const loadImageFile = (file: File): Promise<{ dataUrl: string; width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();

      img.onload = () => {
        resolve({
          dataUrl,
          width: img.width,
          height: img.height,
        });
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = dataUrl;
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
};

/**
 * Creates a canvas element with the specified dimensions
 * @param width - Width of the canvas
 * @param height - Height of the canvas
 * @returns Canvas element and its 2D context
 */
export const createCanvas = (width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas 2D context');
  }

  return { canvas, ctx };
};

/**
 * Crops a portion of an image and returns it as a canvas
 * @param img - The source image element
 * @param cropData - The cropping parameters (x, y, width, height)
 * @returns Canvas containing the cropped image
 */
export const cropImageToCanvas = (img: HTMLImageElement, cropData: CropData): HTMLCanvasElement => {
  const { canvas, ctx } = createCanvas(cropData.width, cropData.height);

  // Draw the cropped portion of the image onto the canvas
  ctx.drawImage(
    img,
    cropData.x, // Source x
    cropData.y, // Source y
    cropData.width, // Source width
    cropData.height, // Source height
    0, // Destination x
    0, // Destination y
    cropData.width, // Destination width
    cropData.height  // Destination height
  );

  return canvas;
};

/**
 * Converts a canvas to a blob URL
 * @param canvas - The canvas to convert
 * @param mimeType - The MIME type for the blob (default: image/png)
 * @returns Promise resolving to the blob URL
 */
export const canvasToBlobUrl = (canvas: HTMLCanvasElement, mimeType = 'image/png'): Promise<string> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        resolve(url);
      } else {
        reject(new Error('Failed to create blob from canvas'));
      }
    }, mimeType);
  });
};

/**
 * Generates a random number between min and max (inclusive)
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Random number between min and max
 */
export const randomBetween = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Cleans up blob URLs to prevent memory leaks
 * @param urls - Array of blob URLs to revoke
 */
export const revokeBlobUrls = (urls: string[]): void => {
  urls.forEach(url => {
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  });
};
