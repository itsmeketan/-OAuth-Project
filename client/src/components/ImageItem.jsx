import React, { memo } from 'react';
import 'react-loading-skeleton/dist/skeleton.css';
import Skeleton from 'react-loading-skeleton';

const ImageItem = ({ img, onSelect, isSelected, isLoading }) => {
  if (isLoading) {
    return (
      <div className="relative rounded overflow-hidden">
        <Skeleton height={192} />
      </div>
    );
  }

  return (
    <div className="relative rounded overflow-hidden group">
      <img
        src={img.small}
        alt={img.description}
        className="w-full h-48 object-cover transition-transform duration-200 group-hover:scale-105"
        loading="lazy"
      />
      <label className="absolute top-2 right-2 bg-white dark:bg-gray-800 bg-opacity-75 rounded-full p-1 cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4"
          checked={isSelected}
          onChange={() => onSelect(img.id)}
        />
      </label>
      {img.description && (
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-black bg-opacity-50 text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity">
          {img.description}
        </div>
      )}
    </div>
  );
};

// Only re-render if props change
export default memo(ImageItem, (prev, next) => {
  return (
    prev.img.id === next.img.id &&
    prev.isSelected === next.isSelected &&
    prev.isLoading === next.isLoading
  );
});