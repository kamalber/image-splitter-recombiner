# Image Splitter & Recombiner

A React application that splits uploaded images into three equal parts and recombines them perfectly. Built with TypeScript and the Canvas API.

## Features

- Upload images (JPEG, PNG, WebP, GIF)
- Automatically splits into 3 equal vertical sections
- Displays each part with dimensions and blob URL
- Recombines parts back into the original image
- Clean, modern UI with smooth animations

## Tech Stack

- React 18
- TypeScript
- Vite
- HTML Canvas API
- CSS3

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Build

```bash
npm run build
```

## How It Works

1. Upload an image using the file selector
2. The image is split into 3 equal vertical sections
3. Each section is displayed with its metadata
4. The sections are recombined to recreate the original image
5. Both the parts and recombined image show blob URLs

## Project Structure

```
src/
├── components/
│   ├── ErrorBoundary.tsx       # Error boundary component
│   ├── ImageUploader.tsx       # File upload handler
│   ├── ImagePartDisplay.tsx    # Displays split parts
│   ├── ImageRecombiner.tsx     # Recombination logic
│   └── ImageSplitter.tsx       # Legacy splitting component
├── hooks/
│   ├── useImageSplitter.ts     # Image splitting hook
│   ├── useImageRecombiner.ts   # Image recombination hook
│   └── useBlobUrlManager.ts    # Blob URL cleanup
├── utils/
│   ├── imageUtils.ts           # Canvas utilities
│   └── splitAlgorithm.ts       # Splitting algorithm
├── types/
│   └── index.ts                # TypeScript definitions
├── App.tsx                      # Main component
├── App.css                      # Styles
├── main.tsx                     # Application entry point
└── index.css                    # Global styles
```

## Configuration

Image constraints are defined in `src/types/index.ts`:

```typescript
export const IMAGE_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024,  // 10MB
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  MIN_PART_SIZE_PERCENT: 0.15,
  NUM_PARTS: 3,
};
```

## License

MIT
