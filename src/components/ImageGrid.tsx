import React from 'react';
import { Grid3x3 } from 'lucide-react';

interface ImageGridProps {
  images: Array<{
    id: string;
    imageUrl: string;
    thumbnailUrl?: string;
  }>;
  columns?: 3 | 4;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, columns = 3 }) => {
  const gridCols = columns === 3 ? 'grid-cols-3' : 'grid-cols-4';
  const gap = columns === 3 ? 'gap-1' : 'gap-1';

  return (
    <div className={`grid ${gridCols} ${gap} w-full max-w-4xl mx-auto px-4 pb-4`}>
      {images.map((image) => (
        <div
          key={image.id}
          className="relative aspect-square bg-gray-100 group cursor-pointer"
        >
          <img
            src={image.thumbnailUrl || image.imageUrl}
            alt={`Post ${image.id}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-4 text-white font-semibold">
              <div className="flex items-center gap-1">
                <svg
                  className="w-5 h-5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>1.2k</span>
              </div>
              <div className="flex items-center gap-1">
                <svg
                  className="w-5 h-5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M21.99 4c0-1.1-.89-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
                </svg>
                <span>89</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ImageGrid;

