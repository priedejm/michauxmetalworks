import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";

const Navbar: React.FC = () => {
  // Add state for mobile menu
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const location = window.location.pathname;
  
  // Function to handle scroll to section
  const scrollToSection = (sectionId: string) => {
    // Check if we're on the home page
    if (location !== "/" && location !== "") {
      // If not on home page, navigate to home page with hash
      window.location.href = `/#${sectionId}`;
      return;
    }
    
    // If already on home page, just scroll to the section
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false); // Close mobile menu after clicking
    }
  };

  // Function to handle navigation with hash
  const navigateToSection = (sectionId: string) => {
    // Always navigate to home page with hash
    window.location.href = `/#${sectionId}`;
    setMobileMenuOpen(false);
  };

  return (
    <header className="pt-4 px-6 md:px-12 lg:px-20">
      <motion.nav 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex justify-between items-center relative"
      >
        <RouterLink to="/" className="flex items-center">
          <div className="text-black mr-4">
            <div className="flex items-center">
              <div className="h-16 w-16 relative">
                <div className="absolute top-0 left-0 text-3xl font-bold">M</div>
                <div className="absolute bottom-0 right-0 text-3xl font-bold">M</div>
              </div>
            </div>
          </div>
          <div className="text-gray-700">
            <div className="text-xl font-bold">MICHAUX</div>
            <div className="text-xl font-bold">METALWORKS</div>
          </div>
        </RouterLink>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex space-x-8">
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('mobile-welding')} 
              className="text-white font-bold uppercase hover:text-blue-200 transition-colors"
            >
              Mobile Welding
            </button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('custom-fabrication')} 
              className="text-white font-bold uppercase hover:text-blue-200 transition-colors"
            >
              Custom Fabrication
            </button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/gallery" className="text-white font-bold uppercase hover:text-blue-200 transition-colors">Gallery</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/store" className="text-white font-bold uppercase hover:text-blue-200 transition-colors">Store</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('contact')} 
              className="text-white font-bold uppercase hover:text-blue-200 transition-colors"
            >
              Reach Out!
            </button>
          </motion.div>
        </div>
        
        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-4">
          <motion.div whileHover={{ scale: 1.1, rotate: 5 }} transition={{ duration: 0.2 }}>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <Icon icon="logos:instagram-icon" className="w-6 h-6" />
            </a>
          </motion.div>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white p-2"
          >
            <Icon 
              icon={mobileMenuOpen ? "lucide:x" : "lucide:menu"} 
              className="w-6 h-6" 
            />
          </button>
        </div>
        
        {/* Instagram Icon (Desktop) */}
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 5 }} 
          transition={{ duration: 0.2 }}
          className="hidden md:block"
        >
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
            <Icon icon="logos:instagram-icon" className="w-6 h-6" />
          </a>
        </motion.div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute top-full left-0 right-0 bg-gray-800 bg-opacity-95 mt-2 py-4 px-6 rounded-lg z-50"
          >
            <div className="flex flex-col space-y-4">
              <button 
                onClick={() => navigateToSection('mobile-welding')}
                className="text-white font-bold uppercase hover:text-blue-200 transition-colors text-left"
              >
                Mobile Welding
              </button>
              <button 
                onClick={() => navigateToSection('custom-fabrication')}
                className="text-white font-bold uppercase hover:text-blue-200 transition-colors text-left"
              >
                Custom Fabrication
              </button>
              <RouterLink 
                to="/gallery" 
                className="text-white font-bold uppercase hover:text-blue-200 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Gallery
              </RouterLink>
              <RouterLink 
                to="/store" 
                className="text-white font-bold uppercase hover:text-blue-200 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Store
              </RouterLink>
              <button 
                onClick={() => navigateToSection('contact')}
                className="text-white font-bold uppercase hover:text-blue-200 transition-colors text-left"
              >
                Reach Out!
              </button>
            </div>
          </motion.div>
        )}
      </motion.nav>
    </header>
  );
};

export default Navbar;