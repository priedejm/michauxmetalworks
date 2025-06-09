import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";

const GalleryPage: React.FC = () => {
  // Gallery images with different heights and widths for Pinterest-style layout
  const galleryImages = [
    { id: 1, src: "https://img.heroui.chat/image/furniture?w=400&h=500&u=gallery-1", alt: "Custom Furniture", className: "h-auto" },
    { id: 2, src: "https://img.heroui.chat/image/places?w=400&h=300&u=gallery-2", alt: "Welding Project", className: "h-auto" },
    { id: 3, src: "https://img.heroui.chat/image/places?w=400&h=400&u=gallery-3", alt: "Metal Work", className: "h-auto" },
    { id: 4, src: "https://img.heroui.chat/image/furniture?w=600&h=400&u=gallery-4", alt: "Custom Table", className: "h-auto" },
    { id: 5, src: "https://img.heroui.chat/image/places?w=400&h=350&u=gallery-5", alt: "Industrial Project", className: "h-auto" },
    { id: 6, src: "https://img.heroui.chat/image/furniture?w=400&h=300&u=gallery-6", alt: "Metal Bench", className: "h-auto" },
    { id: 7, src: "https://img.heroui.chat/image/places?w=400&h=450&u=gallery-7", alt: "Welding Work", className: "h-auto" },
    { id: 8, src: "https://img.heroui.chat/image/furniture?w=400&h=400&u=gallery-8", alt: "Custom Shelf", className: "h-auto" },
    { id: 9, src: "https://img.heroui.chat/image/places?w=300&h=500&u=gallery-9", alt: "Metal Fabrication", className: "h-auto" },
    { id: 10, src: "https://img.heroui.chat/image/furniture?w=500&h=300&u=gallery-10", alt: "Custom Furniture", className: "h-auto" },
    { id: 11, src: "https://img.heroui.chat/image/places?w=400&h=400&u=gallery-11", alt: "Welding Project", className: "h-auto" },
    { id: 12, src: "https://img.heroui.chat/image/furniture?w=350&h=500&u=gallery-12", alt: "Metal Table", className: "h-auto" },
    { id: 13, src: "https://img.heroui.chat/image/places?w=500&h=300&u=gallery-13", alt: "Industrial Work", className: "h-auto" },
    { id: 14, src: "https://img.heroui.chat/image/furniture?w=400&h=600&u=gallery-14", alt: "Custom Shelf", className: "h-auto" },
    { id: 15, src: "https://img.heroui.chat/image/places?w=450&h=300&u=gallery-15", alt: "Metal Project", className: "h-auto" },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-[#6b7280] bg-opacity-90">
        <Navbar />
      </div>
      
      <div className="container mx-auto py-12 px-4">
        <AnimatedElement>
          <h1 className="text-4xl font-bold text-center mb-2">Gallery</h1>
        </AnimatedElement>
        <AnimatedElement delay={0.2}>
          <div className="w-full flex justify-center mb-12">
            <div className="w-20 h-1 bg-blue-400"></div>
          </div>
        </AnimatedElement>
        
        {/* Pinterest-style masonry layout */}
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4">
          {galleryImages.map((image, index) => (
            <AnimatedElement 
              key={image.id} 
              delay={0.1 * (index % 5)} 
              animation="fadeIn"
              className="mb-4 break-inside-avoid"
            >
              <motion.img 
                src={image.src} 
                alt={image.alt} 
                className="w-full object-cover rounded-lg shadow-md hover:shadow-xl transition-shadow"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              />
            </AnimatedElement>
          ))}
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default GalleryPage;