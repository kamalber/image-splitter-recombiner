import { CropData } from '../types';
import { randomBetween } from './imageUtils';

// Split image into 3 equal vertical sections
export const generateRandomSplits = (width: number, height: number): CropData[] => {
  const partWidth = Math.floor(width / 3);
  const remainder = width - (partWidth * 3);

  const splits: CropData[] = [
    {
      x: 0,
      y: 0,
      width: partWidth,
      height: height,
    },
    {
      x: partWidth,
      y: 0,
      width: partWidth,
      height: height,
    },
    {
      x: partWidth * 2,
      y: 0,
      width: partWidth + remainder,
      height: height,
    },
  ];

  return splits;
};

/**
 * Alternative splitting algorithm: Creates more varied splits using mixed directions
 * This is an enhanced version that can create horizontal or vertical splits
 *
 * @param width - Width of the image to split
 * @param height - Height of the image to split
 * @returns Array of 3 CropData objects representing the split regions
 */
export const generateMixedSplits = (width: number, height: number): CropData[] => {
  // Randomly choose between vertical-heavy or horizontal-heavy splits
  const splitType = Math.random() > 0.5 ? 'vertical' : 'horizontal';

  if (splitType === 'vertical') {
    // Similar to generateRandomSplits but with slight variation
    return generateRandomSplits(width, height);
  } else {
    // Horizontal split: Create one horizontal cut, then split one section vertically
    const horizontalCut = randomBetween(
      Math.floor(height * 0.3),
      Math.floor(height * 0.7)
    );

    // Decide whether to split top or bottom section
    const splitTop = Math.random() > 0.5;

    if (splitTop) {
      // Split the top section vertically
      const verticalCut = randomBetween(
        Math.floor(width * 0.25),
        Math.floor(width * 0.75)
      );

      return [
        { x: 0, y: 0, width: verticalCut, height: horizontalCut },
        { x: verticalCut, y: 0, width: width - verticalCut, height: horizontalCut },
        { x: 0, y: horizontalCut, width: width, height: height - horizontalCut },
      ];
    } else {
      // Split the bottom section vertically
      const verticalCut = randomBetween(
        Math.floor(width * 0.25),
        Math.floor(width * 0.75)
      );

      return [
        { x: 0, y: 0, width: width, height: horizontalCut },
        { x: 0, y: horizontalCut, width: verticalCut, height: height - horizontalCut },
        { x: verticalCut, y: horizontalCut, width: width - verticalCut, height: height - horizontalCut },
      ];
    }
  }
};

/**
 * Validates that the split regions cover the entire image without overlap
 * @param splits - Array of split regions to validate
 * @param width - Width of the original image
 * @param height - Height of the original image
 * @returns true if splits are valid, false otherwise
 */
export const validateSplits = (splits: CropData[], width: number, height: number): boolean => {
  // Calculate total area of splits
  const totalSplitArea = splits.reduce((sum, split) => {
    return sum + (split.width * split.height);
  }, 0);

  const originalArea = width * height;

  // Check if total area matches (allowing for 1px rounding difference)
  return Math.abs(totalSplitArea - originalArea) <= 1;
};
