import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { useContent } from "@/cms/SiteData";

const Navbar: React.FC = () => {
  // Add state for mobile menu
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const location = window.location.pathname;
  const navigate = useNavigate();
  const { instagramUrl } = useContent().site.contact;
  
  // Secret admin access state
  const [logoClickCount, setLogoClickCount] = React.useState(0);
  const [lastClickTime, setLastClickTime] = React.useState(0);
  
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

  // Handle secret admin access via logo clicks
  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    const currentTime = Date.now();
    const timeSinceLastClick = currentTime - lastClickTime;
    
    // Reset count if more than 2 seconds have passed
    if (timeSinceLastClick > 2000) {
      setLogoClickCount(1);
    } else {
      setLogoClickCount(prev => prev + 1);
    }
    
    setLastClickTime(currentTime);
    
    // Navigate to admin after 5 clicks
    if (logoClickCount + 1 >= 5) {
      setLogoClickCount(0);
      navigate('/admin');
      return;
    }
    
    // Navigate to home normally if not admin access
    if (location !== "/" && location !== "") {
      navigate('/');
    }
  };

  return (
    <header className="pt-4 px-6 md:px-12 lg:px-20">
      <motion.nav 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex justify-between items-center relative"
      >
        <div className="flex items-center cursor-pointer" onClick={handleLogoClick}>
          <img 
            src="/assets/logos/logo2-tan.webp" 
            alt="Michaux Metalworks Logo" 
            className="h-[4.5rem] sm:h-24 lg:h-32 w-auto ml-2 sm:ml-4 lg:ml-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
          />
        </div>
        
        {/* Desktop Navigation */}
        <div className="hidden lg:flex space-x-6">
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('mobile-welding')} 
              className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
            >
              Mobile Welding
            </button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('custom-fabrication')} 
              className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
            >
              Custom Fabrication
            </button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/gallery" className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">Gallery</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/about" className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">About</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/shop" className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">Shop</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('contact')} 
              className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
            >
              Reach Out!
            </button>
          </motion.div>
        </div>
        
        {/* Medium Screen Navigation (md but not lg) */}
        <div className="hidden md:flex lg:hidden space-x-4">
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/gallery" className="text-white text-base font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">Gallery</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/about" className="text-white text-base font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">About</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <RouterLink to="/shop" className="text-white text-base font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">Shop</RouterLink>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
            <button 
              onClick={() => navigateToSection('contact')} 
              className="text-white text-base font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
            >
              Contact
            </button>
          </motion.div>
        </div>
        
        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-4">
          <motion.div whileHover={{ scale: 1.1, rotate: 5 }} transition={{ duration: 0.2 }}>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
              <Icon icon="lucide:instagram" className="w-7 h-7" />
            </a>
          </motion.div>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white p-2"
          >
            <Icon 
              icon={mobileMenuOpen ? "lucide:x" : "lucide:menu"} 
              className="w-7 h-7" 
            />
          </button>
        </div>
        
        {/* Instagram Icon (Desktop) */}
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 5 }} 
          transition={{ duration: 0.2 }}
          className="hidden lg:block"
        >
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
            <Icon icon="lucide:instagram" className="w-7 h-7" />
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
                className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors text-left"
              >
                Mobile Welding
              </button>
              <button 
                onClick={() => navigateToSection('custom-fabrication')}
                className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors text-left"
              >
                Custom Fabrication
              </button>
              <RouterLink 
                to="/gallery" 
                className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Gallery
              </RouterLink>
              <RouterLink 
                to="/about" 
                className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </RouterLink>
              <RouterLink 
                to="/shop" 
                className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Shop
              </RouterLink>
              <button 
                onClick={() => navigateToSection('contact')}
                className="text-white text-lg font-bold uppercase hover:text-blue-200 transition-colors text-left"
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