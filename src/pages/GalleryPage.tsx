import React from "react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";
import { OptimizedImage, useImagePreloader, LoadingScreen } from '../components/OptimizedImage';
import HeroBackground from '../components/HeroBackground';
import { useContent, useMediaList, useSiteData } from '@/cms/SiteData';

/** Readable name for alt text: "/uploads/gallery/1712_65f1_shop-door.jpg" -> "shop-door.jpg". */
const nameFromUrl = (url: string) => {
  const last = url.split("/").pop() ?? "";
  try {
    return decodeURIComponent(last).replace(/^d+_[0-9a-f]+_/, "");
  } catch {
    return last;
  }
};

const GalleryPage: React.FC = () => {
  const { loaded, online, media } = useSiteData();
  const { text } = useContent().gallery;
  const items = useMediaList("gallery");
  const galleryImages = React.useMemo(
    () => items.map((m) => ({ ...m, id: m.url, originalName: nameFromUrl(m.url) })),
    [items.map((m) => m.url).join("|")],
  );
  // A cached copy renders straight away; only a first visit waits for the server.
  const loading = !loaded && !("gallery" in media);
  const error = loaded && !online ? "The server could not be reached." : null;

  // Image modal state
  const [selectedImageIndex, setSelectedImageIndex] = React.useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // Critical images for preloading (first few visible images)
  const criticalImages = React.useMemo(() => 
    galleryImages.slice(0, 6).filter(img => img.kind === 'image').map(img => img.url),
    [galleryImages]
  );

  // Preload critical images
  const { isLoading: criticalImagesLoading } = useImagePreloader(criticalImages, true);

  // Image modal functions
  const openImageModal = (index: number) => {
    setSelectedImageIndex(index);
    setIsModalOpen(true);
  };

  const closeImageModal = () => {
    setIsModalOpen(false);
    setSelectedImageIndex(null);
  };

  const nextImage = () => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex + 1) % galleryImages.length);
    }
  };

  const prevImage = () => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex(selectedImageIndex === 0 ? galleryImages.length - 1 : selectedImageIndex - 1);
    }
  };

  // Handle keyboard navigation for modal
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isModalOpen) return;
      
      if (e.key === 'Escape') {
        closeImageModal();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      } else if (e.key === 'ArrowLeft') {
        prevImage();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, selectedImageIndex, galleryImages.length]);

  // Show loading screen while images load
  if (loading) {
    return (
      <div className="relative min-h-screen overflow-x-hidden max-w-full">
        <HeroBackground overlay={false} />
        <div className="relative z-10">
          <Navbar />
          <div className="bg-[#f0ebd8] mt-16 min-h-[calc(100vh-64px)] flex items-center justify-center">
            <div className="text-center">
              <Icon icon="lucide:loader" className="w-12 h-12 mx-auto animate-spin text-blue-500 mb-4" />
              <p className="text-xl font-medium text-gray-700">Loading Gallery...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if loading failed
  if (error && galleryImages.length === 0) {
    return (
      <div className="relative min-h-screen overflow-x-hidden max-w-full">
        <HeroBackground overlay={false} />
        <div className="relative z-10">
          <Navbar />
          <div className="bg-[#f0ebd8] mt-16 min-h-[calc(100vh-64px)] flex items-center justify-center">
            <div className="text-center bg-white bg-opacity-90 rounded-lg p-8 max-w-md">
              <Icon icon="lucide:alert-circle" className="w-16 h-16 mx-auto text-red-500 mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Gallery Unavailable</h2>
              <p className="text-gray-600 mb-4">We're having trouble loading the gallery right now.</p>
              <p className="text-sm text-gray-500">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden max-w-full" style={{touchAction: 'pan-y pinch-zoom'}}>
      <HeroBackground />

      {/* Content */}
      <div className="relative z-10 overflow-x-hidden">
        {/* Navbar */}
        <Navbar />
        
        {/* Gallery Content with Beige Background */}
        <div className="bg-[#f0ebd8] mt-16 min-h-[calc(100vh-64px)] overflow-x-hidden">
          <div className="container mx-auto py-12 px-4 overflow-x-hidden">
            <AnimatedElement>
              <h1 className="text-4xl font-bold text-center mb-2">{text.heading}</h1>
            </AnimatedElement>
            <AnimatedElement delay={0.2}>
              <div className="w-full flex justify-center mb-4">
                <div className="w-20 h-1 bg-blue-400"></div>
              </div>
            </AnimatedElement>
            
            {/* Gallery Statistics */}
            {galleryImages.length > 0 && (
              <AnimatedElement delay={0.3}>
                <div className="text-center mb-8">
                  <p className="text-gray-600 text-sm">
                    Showing {galleryImages.length} images
                  </p>
                </div>
              </AnimatedElement>
            )}
            
            {/* Empty State */}
            {galleryImages.length === 0 ? (
              <AnimatedElement delay={0.4}>
                <div className="text-center text-gray-600 py-12 bg-white bg-opacity-50 rounded-lg max-w-md mx-auto">
                  <Icon icon="lucide:image" className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">{text.emptyTitle}</h3>
                  <p className="text-gray-500">{text.emptyText}</p>
                </div>
              </AnimatedElement>
            ) : (
              /* Masonry Pinterest-style layout */
              <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
                {galleryImages.map((image, index) => (
                  <motion.div
                    key={image.id}
                    className="relative group cursor-pointer overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 break-inside-avoid mb-4 inline-block w-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.05 * (index % 8) }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => openImageModal(index)}
                  >
                    {image.kind === 'video' ? (
                      <video
                        src={image.url}
                        poster={image.poster}
                        className="w-full rounded-lg bg-black block"
                        playsInline
                        preload="metadata"
                        controls
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <OptimizedImage
                        src={image.url}
                        alt={image.originalName}
                        className="w-full rounded-lg"
                        priority={index < 6}
                      />
                    )}

                    {/* Hover overlay with zoom indicator */}
                    {image.kind !== 'video' && (
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 rounded-lg flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="bg-white bg-opacity-90 p-2 rounded-full">
                          <Icon icon="lucide:zoom-in" className="w-5 h-5 text-gray-800" />
                        </div>
                      </div>
                    </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <Footer />

        {/* Image Modal - Most Robust Solution */}
        {isModalOpen && selectedImageIndex !== null && galleryImages[selectedImageIndex] && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center overflow-hidden"
            style={{ padding: '4rem' }}
          >
            {/* Close button */}
            <button
              onClick={closeImageModal}
              className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors duration-200 z-10"
              aria-label="Close modal"
            >
              <Icon icon="lucide:x" className="w-8 h-8" />
            </button>

            {/* Previous button */}
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 transition-colors duration-200 z-10"
              aria-label="Previous image"
            >
              <Icon icon="lucide:chevron-left" className="w-12 h-12" />
            </button>

            {/* Next button */}
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 transition-colors duration-200 z-10"
              aria-label="Next image"
            >
              <Icon icon="lucide:chevron-right" className="w-12 h-12" />
            </button>

            {/* Image - Native img tag for maximum control */}
            {galleryImages[selectedImageIndex].kind === 'video' ? (
              <video
                key={galleryImages[selectedImageIndex].url}
                src={galleryImages[selectedImageIndex].url}
                poster={galleryImages[selectedImageIndex].poster}
                className="rounded-lg"
                style={{ maxWidth: '100%', maxHeight: '100%', display: 'block', margin: 'auto' }}
                playsInline
                preload="metadata"
                controls
                autoPlay
              />
            ) : (
            <img
              src={galleryImages[selectedImageIndex].url}
              alt={galleryImages[selectedImageIndex].originalName}
              className="rounded-lg"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                display: 'block',
                margin: 'auto'
              }}
            />
            )}

            {/* Image counter only */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
              <div className="text-white bg-black bg-opacity-50 px-3 py-1 rounded-full">
                {selectedImageIndex + 1} / {galleryImages.length}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GalleryPage;