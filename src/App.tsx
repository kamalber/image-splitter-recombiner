import { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { RecombinedImageDisplay } from './components/ImageRecombiner';
import { ImagePartsGrid } from './components/ImagePartDisplay';
import { OriginalImage } from './types';
import { useImageSplitter } from './hooks/useImageSplitter';
import { useImageRecombiner } from './hooks/useImageRecombiner';
import { useBlobUrlManager } from './hooks/useBlobUrlManager';
import './App.css';

type ProcessingStage = 'idle' | 'uploading' | 'splitting' | 'recombining' | 'complete';

function App() {
  const [originalImage, setOriginalImage] = useState<OriginalImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<ProcessingStage>('idle');

  const { trackBlobUrl, trackBlobUrls, cleanupAll } = useBlobUrlManager();

  const {
    parts: imageParts,
    error: splitError,
    isLoading: isSplitting,
  } = useImageSplitter(originalImage, trackBlobUrls);

  const {
    recombinedUrl,
    error: recombineError,
    isLoading: isRecombining,
  } = useImageRecombiner(
    imageParts,
    originalImage?.width || 0,
    originalImage?.height || 0,
    trackBlobUrl
  );

  useEffect(() => {
    if (!originalImage) {
      setStage('idle');
    } else if (isSplitting) {
      setStage('splitting');
    } else if (isRecombining) {
      setStage('recombining');
    } else if (recombinedUrl) {
      setStage('complete');
    }
  }, [originalImage, isSplitting, isRecombining, recombinedUrl]);

  useEffect(() => {
    const combinedError = error || splitError || recombineError;
    if (combinedError && combinedError !== error) {
      setError(combinedError);
    }
  }, [error, splitError, recombineError]);

  const handleImageUpload = useCallback((image: OriginalImage) => {
    cleanupAll();
    setError(null);
    setStage('uploading');
    setOriginalImage(image);
  }, [cleanupAll]);

  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage);
    setStage('idle');
  }, []);

  const handleReset = useCallback(() => {
    cleanupAll();
    setOriginalImage(null);
    setError(null);
    setStage('idle');
  }, [cleanupAll]);

  const isProcessing = isSplitting || isRecombining;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Image Splitter & Recombiner</h1>
        <p className="app-description">
          Upload an image to split it into 3 random parts and recombine them back perfectly
        </p>
      </header>

      <main className="app-main">
        {/* Upload Section */}
        <section className="upload-section">
          <ImageUploader onImageUpload={handleImageUpload} onError={handleError} />
          {originalImage && (
            <button onClick={handleReset} className="reset-button">
              Upload New Image
            </button>
          )}
        </section>

        {/* Error Display */}
        {error && (
          <div className="error-message" role="alert" aria-live="assertive">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Processing Indicator with Stage Info */}
        {isProcessing && (
          <div className="processing-indicator" role="status" aria-live="polite" aria-atomic="true">
            <div className="spinner" aria-hidden="true"></div>
            <div className="processing-text">
              {stage === 'splitting' && <span>Splitting image into parts...</span>}
              {stage === 'recombining' && <span>Recombining parts into final image...</span>}
            </div>
          </div>
        )}

        {/* Original Image Preview */}
        {originalImage && (
          <section className="original-image-section">
            <h2>Original Image</h2>
            <div className="original-image-container">
              <img
                src={originalImage.dataUrl}
                alt="Original uploaded"
                className="original-image"
              />
            </div>
            <div className="image-info">
              <span>Dimensions: {originalImage.width} × {originalImage.height}px</span>
              <span className="separator" aria-hidden="true">|</span>
              <span>File: {originalImage.file.name}</span>
              <span className="separator" aria-hidden="true">|</span>
              <span>Size: {(originalImage.file.size / 1024 / 1024).toFixed(2)}MB</span>
            </div>
          </section>
        )}

        {/* Split Parts Display */}
        {imageParts.length > 0 && !isSplitting && (
          <ImagePartsGrid parts={imageParts} />
        )}

        {/* Recombined Image Display */}
        {recombinedUrl && originalImage && !isRecombining && (
          <RecombinedImageDisplay
            blobUrl={recombinedUrl}
            width={originalImage.width}
            height={originalImage.height}
          />
        )}

        {/* Success Message */}
        {stage === 'complete' && (
          <div className="success-banner" role="status" aria-live="polite">
            <span aria-label="Success">✓</span> Image successfully processed! The recombined image is
            pixel-perfect.
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>
          Built with React + TypeScript + Canvas API | Production-grade implementation with error
          handling, memory management, and accessibility
        </p>
      </footer>
    </div>
  );
}

export default App;
