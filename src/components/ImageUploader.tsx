import React, { useRef, ChangeEvent } from 'react';
import { OriginalImage, IMAGE_CONFIG } from '../types';
import { validateImageFile, validateImageDimensions, loadImageFile } from '../utils/imageUtils';

interface ImageUploaderProps {
  /** Callback function when image is successfully uploaded */
  onImageUpload: (image: OriginalImage) => void;
  /** Callback function when an error occurs */
  onError: (error: string) => void;
}

/**
 * ImageUploader Component
 * Handles file input, validation, and loading of images
 *
 * @component
 */
export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, onError }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Handles file selection from the input element
   */
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    // Validate the file
    const validationError = validateImageFile(file);
    if (validationError) {
      onError(validationError);
      // Reset the input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    try {
      // Load the image and get its dimensions
      const { dataUrl, width, height } = await loadImageFile(file);

      // Validate image dimensions
      const dimensionError = validateImageDimensions(width, height);
      if (dimensionError) {
        onError(dimensionError);
        // Reset the input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Create the OriginalImage object
      const originalImage: OriginalImage = {
        file,
        dataUrl,
        width,
        height,
      };

      onImageUpload(originalImage);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load image';
      onError(errorMessage);

      // Reset the input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const acceptedTypes = IMAGE_CONFIG.ACCEPTED_TYPES.join(',');
  const maxSizeMB = IMAGE_CONFIG.MAX_FILE_SIZE / (1024 * 1024);

  return (
    <div className="image-uploader">
      <div className="upload-controls">
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes}
          onChange={handleFileChange}
          className="file-input"
          id="image-file-input"
        />
        <label htmlFor="image-file-input" className="file-label">
          Choose Image
        </label>
        <span className="file-info">
          Accepted: JPEG, PNG, WebP, GIF (max {maxSizeMB}MB)
        </span>
      </div>
    </div>
  );
};
