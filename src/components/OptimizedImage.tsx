// OptimizedImage.tsx - A custom component for better image loading
import React, { useState, useRef, useEffect } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  placeholderColor?: string;
  blur?: boolean;
  priority?: boolean;
  onClick?: () => void;
  width?: number;
  height?: number;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  style = {},
  placeholderColor = '#f3f4f6',
  blur = true,
  priority = false,
  onClick,
  width,
  height,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (priority) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '50px' } // Start loading 50px before the image comes into view
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  // Preload critical images
  useEffect(() => {
    if (priority && src) {
      const img = new Image();
      img.src = src;
    }
  }, [src, priority]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={style}
      onClick={onClick}
    >
      {/* Placeholder/Loading state */}
      <div
        className={`absolute inset-0 bg-gray-200 flex items-center justify-center transition-opacity duration-300 ${
          isLoaded ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ backgroundColor: placeholderColor }}
      >
        {!hasError && (
          <div className="animate-pulse">
            <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      {/* Actual image */}
      {isInView && !hasError && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-cover transition-all duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${blur && !isLoaded ? 'blur-sm' : ''}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
        />
      )}

      {/* Error state */}
      {hasError && (
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
          <div className="text-gray-400 text-center">
            <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-sm">Failed to load</span>
          </div>
        </div>
      )}
    </div>
  );
};

// BackgroundImageCarousel.tsx - Optimized background image carousel
interface BackgroundImageCarouselProps {
  images: string[];
  currentIndex: number;
  className?: string;
  children?: React.ReactNode;
}

const BackgroundImageCarousel: React.FC<BackgroundImageCarouselProps> = ({
  images,
  currentIndex,
  className = '',
  children
}) => {
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set());

  // Preload the first image and the next one
  useEffect(() => {
    const preloadImage = (index: number) => {
      if (loadedImages.has(index)) return;
      
      const img = new Image();
      img.onload = () => {
        setLoadedImages(prev => new Set(prev).add(index));
      };
      img.src = images[index];
    };

    // Always preload current image
    preloadImage(currentIndex);
    
    // Preload next image
    const nextIndex = (currentIndex + 1) % images.length;
    preloadImage(nextIndex);
  }, [currentIndex, images, loadedImages]);

  return (
    <div className={`relative ${className}`}>
      {/* Background images */}
      <div className="absolute inset-0">
        {images.map((imageSrc, index) => (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-500 ${
              index === currentIndex && loadedImages.has(index) ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: loadedImages.has(index) ? `
                linear-gradient(to bottom, 
                  rgba(0, 0, 0, 0.5) 0%, 
                  rgba(0, 0, 0, 0.15) 30%, 
                  rgba(0, 0, 0, 0.05) 60%,
                  rgba(0, 0, 0, 0.3) 100%
                ),
                url('${imageSrc}')
              ` : undefined,
            }}
          />
        ))}
        
        {/* Loading placeholder for background */}
        {!loadedImages.has(currentIndex) && (
          <div className="absolute inset-0 bg-gray-300 animate-pulse" />
        )}
      </div>

      {/* Content overlay */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// ImagePreloader.tsx - Utility for preloading critical images
const useImagePreloader = (imageSources: string[], priority: boolean = false) => {
  const [loadedCount, setLoadedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!priority || imageSources.length === 0) {
      setIsLoading(false);
      return;
    }

    let loadedImages = 0;
    const totalImages = imageSources.length;

    const preloadPromises = imageSources.map((src) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = img.onerror = () => {
          loadedImages++;
          setLoadedCount(loadedImages);
          if (loadedImages === totalImages) {
            setIsLoading(false);
          }
          resolve();
        };
        img.src = src;
      });
    });

    Promise.all(preloadPromises).then(() => {
      setIsLoading(false);
    });
  }, [imageSources, priority]);

  return { loadedCount, isLoading, progress: (loadedCount / imageSources.length) * 100 };
};

// LoadingScreen.tsx - Optional loading screen component
const LoadingScreen: React.FC<{ progress: number }> = ({ progress }) => {
  return (
    <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="mb-4">
          <svg className="w-16 h-16 mx-auto animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
        <div className="text-gray-600 mb-2">Loading...</div>
        <div className="w-48 bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-sm text-gray-500 mt-2">{Math.round(progress)}%</div>
      </div>
    </div>
  );
};

export { OptimizedImage, BackgroundImageCarousel, useImagePreloader, LoadingScreen };