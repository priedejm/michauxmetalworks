import React from "react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";
import { OptimizedImage, useImagePreloader, LoadingScreen } from '../components/OptimizedImage';

interface GalleryImage {
  id: string;
  name: string;
  originalName: string;
  url: string;
  path: string;
  size: number;
  type: string;
  width: number;
  height: number;
  source: 'uploaded' | 'static';
  canDelete: boolean;
  lastModified: string;
}

const GalleryPage: React.FC = () => {
  // State for dynamic gallery images
  const [galleryImages, setGalleryImages] = React.useState<GalleryImage[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Image modal state
  const [selectedImageIndex, setSelectedImageIndex] = React.useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // Load gallery images from backend
  React.useEffect(() => {
    const loadGalleryImages = async () => {
      try {
        console.log('Loading gallery images...');
        
        const response = await fetch('/get-gallery-images.php');
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          console.log(`Successfully loaded ${data.totalCount} gallery images (${data.uploadedCount} uploaded, ${data.staticCount} static)`);
          setGalleryImages(data.images);
          setError(null);
        } else {
          throw new Error(data.error || 'Failed to load gallery images');
        }
      } catch (err) {
        console.error('Error loading gallery images:', err);
        setError(err instanceof Error ? err.message : 'Failed to load gallery images');
        // Set empty array on error
        setGalleryImages([]);
      } finally {
        setLoading(false);
      }
    };

    loadGalleryImages();
  }, []);

  // Critical images for preloading (first few visible images)
  const criticalImages = React.useMemo(() => 
    galleryImages.slice(0, 6).map(img => img.url), 
    [galleryImages]
  );

  // Preload critical images
  const { isLoading: criticalImagesLoading } = useImagePreloader(criticalImages, true);

  // Mobile scroll lock effect
  React.useEffect(() => {
    // Lock scrolling to vertical only
    document.body.style.overflowX = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.touchAction = 'pan-y pinch-zoom';
    document.documentElement.style.overflowX = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.documentElement.style.maxWidth = '100vw';
    
    // Cleanup on unmount
    return () => {
      document.body.style.overflowX = '';
      document.body.style.overscrollBehavior = '';
      document.body.style.touchAction = '';
      document.documentElement.style.overflowX = '';
      document.documentElement.style.overscrollBehavior = '';
      document.documentElement.style.maxWidth = '';
    };
  }, []);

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
        <div className="fixed top-0 left-0 w-full h-full z-[-1] overflow-hidden">
          <OptimizedImage
            src="./assets/lowcountry3.webp"
            alt="Background"
            className="absolute inset-0 w-full h-full"
            priority={true}
            placeholderColor="#2a2a2a"
          />
        </div>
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
        <div className="fixed top-0 left-0 w-full h-full z-[-1] overflow-hidden">
          <OptimizedImage
            src="./assets/lowcountry3.webp"
            alt="Background"
            className="absolute inset-0 w-full h-full"
            priority={true}
            placeholderColor="#2a2a2a"
          />
        </div>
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
      {/* Fixed Background Image - Same as Home */}
      <div className="fixed top-0 left-0 w-full h-full z-[-1] overflow-hidden">
        <OptimizedImage
          src="./assets/lowcountry3.webp"
          alt="Background"
          className="absolute inset-0 w-full h-full"
          style={{
            background: `linear-gradient(to bottom, 
              rgba(0, 0, 0, 0.5) 0%, 
              rgba(0, 0, 0, 0.15) 30%, 
              rgba(0, 0, 0, 0.05) 60%,
              rgba(0, 0, 0, 0.3) 100%
            )`
          }}
          priority={true}
          placeholderColor="#2a2a2a"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 overflow-x-hidden">
        {/* Navbar */}
        <Navbar />
        
        {/* Gallery Content with Beige Background */}
        <div className="bg-[#f0ebd8] mt-16 min-h-[calc(100vh-64px)] overflow-x-hidden">
          <div className="container mx-auto py-12 px-4 overflow-x-hidden">
            <AnimatedElement>
              <h1 className="text-4xl font-bold text-center mb-2">Gallery</h1>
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
                  <h3 className="text-xl font-semibold mb-2">No Images Yet</h3>
                  <p className="text-gray-500">Gallery images will appear here once they're uploaded.</p>
                </div>
              </AnimatedElement>
            ) : (
              /* Pinterest-style masonry layout - Now responsive for mobile too */
              <div className="columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 overflow-x-hidden">
                {galleryImages.map((image, index) => (
                  <AnimatedElement 
                    key={image.id} 
                    delay={0.1 * (index % 5)} 
                    animation="fadeIn"
                    className="mb-3 sm:mb-4 break-inside-avoid overflow-hidden"
                  >
                    <motion.div
                      className="relative group cursor-pointer overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.3 }}
                      onClick={() => openImageModal(index)}
                    >
                      <OptimizedImage
                        src={image.url}
                        alt={image.originalName}
                        className="w-full rounded-lg"
                        priority={index < 6} // Prioritize first 6 images
                      />
                      
                      {/* Hover overlay with zoom indicator */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 rounded-lg flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="bg-white bg-opacity-90 p-2 rounded-full">
                            <Icon icon="lucide:zoom-in" className="w-5 h-5 text-gray-800" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatedElement>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <Footer />

        {/* Image Modal - Now with OptimizedImage */}
        {isModalOpen && selectedImageIndex !== null && galleryImages[selectedImageIndex] && (
          <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center overflow-hidden">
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

            {/* Image */}
            <div className="relative w-[90vw] h-[90vh] flex items-center justify-center overflow-hidden">
              <OptimizedImage
                src={galleryImages[selectedImageIndex].url}
                alt={galleryImages[selectedImageIndex].originalName}
                className="max-w-full max-h-full rounded-lg"
                style={{ objectFit: 'contain' }}
                priority={true}
              />
            </div>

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