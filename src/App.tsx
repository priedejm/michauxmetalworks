import React from "react";
import { ScrollShadow } from "@heroui/react";
import { Icon } from "@iconify/react";
import { Routes, Route, Link as RouterLink, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import GalleryPage from "./pages/GalleryPage";
import StorePage from "./pages/StorePage";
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
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/store" element={<StorePage />} />
    </Routes>
  );
};

export default App;