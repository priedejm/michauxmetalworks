import React from "react";
import { ScrollShadow } from "@heroui/react";
import { Icon } from "@iconify/react";
import { Routes, Route, Link as RouterLink, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import GalleryPage from "./pages/GalleryPage";
import StorePage from "./pages/StorePage";
import AboutPage from "./pages/AboutPage";
import AdminPage from "./pages/AdminPage";
import "./index.css";

const App: React.FC = () => {
  const location = useLocation();
  
  React.useEffect(() => {
    // Check if there's a hash in the URL when the component mounts or location changes
    if (location.hash) {
      // Remove the # symbol
      const id = location.hash.substring(1);
      
      // Find the element with the id
      const element = document.getElementById(id);
      
      // If the element exists, scroll to it
      if (element) {
        // Small delay to ensure the page has fully rendered
        setTimeout(() => {
          // Get the navbar height to offset the scroll
          // Navbar is approximately 80px on mobile, 100px on tablet, 120-125px on desktop
          const navbarHeight = window.innerWidth >= 1024 ? 125 : window.innerWidth >= 768 ? 100 : 80;
          
          // Calculate the position to scroll to (element position minus navbar height)
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - navbarHeight - 20; // Extra 20px padding
          
          // Scroll to the calculated position
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  }, [location]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/shop" element={<StorePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
};

export default App;