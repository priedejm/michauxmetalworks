import React from "react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";
import { OptimizedImage } from '../components/OptimizedImage';
import useWebsiteImages from '../hooks/useWebsiteImages';

const AboutPage: React.FC = () => {
  // Load dynamic images from server
  const { images: websiteImages, loading: imagesLoading, error: imagesError } = useWebsiteImages();

  // Mobile scroll lock effect
  React.useEffect(() => {
    document.body.style.overflowX = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.touchAction = 'pan-y pinch-zoom';
    document.documentElement.style.overflowX = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    
    return () => {
      document.body.style.overflowX = '';
      document.body.style.overscrollBehavior = '';
      document.body.style.touchAction = '';
      document.documentElement.style.overflowX = '';
      document.documentElement.style.overscrollBehavior = '';
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden max-w-full" style={{touchAction: 'pan-y pinch-zoom'}}>
      {/* Fixed Background Image */}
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
        <Navbar />
        
        {/* About Content with Beige Background */}
        <div className="bg-[#f0ebd8] mt-16 min-h-[calc(100vh-64px)] overflow-x-hidden">
          <div className="container mx-auto py-8 md:py-16 px-4 overflow-x-hidden">

            {/* Main About Section */}
            <div className="max-w-7xl mx-auto">
              
              {/* Mobile-First Stack Layout */}
              <div className="flex flex-col lg:grid lg:grid-cols-2 gap-8 lg:gap-16 lg:items-start">
                
                {/* Large Profile Image */}
                <AnimatedElement delay={0.3} animation="fadeInLeft">
                  <div className="w-full order-1">
                    <div className="w-full aspect-square md:aspect-[4/5] lg:h-[600px] rounded-3xl overflow-hidden bg-white p-4">
                      <img
                        src={websiteImages?.aboutProfile || '/assets/default-profile.jpg'}
                        alt="Owner Profile"
                        className="w-full h-full rounded-2xl object-cover"
                      />
                    </div>
                  </div>
                </AnimatedElement>

                {/* Story Content */}
                <AnimatedElement delay={0.4} animation="fadeInRight">
                  <div className="order-2 bg-white bg-opacity-90 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8 lg:p-10">
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-4 md:mb-6">
                      My Story
                    </h2>
                    
                    <div className="space-y-4 md:space-y-5 text-gray-700 leading-relaxed">
                      <p className="text-sm md:text-base lg:text-lg">
                        Welding has been a part of my life since I was a kid, when I first learned alongside my dad restoring vehicles. What started as a hands-on skill quickly grew into a passion, and I continued to expand my abilities throughout college working in the equipment mechanic space.
                      </p>
                      
                      <p className="text-sm md:text-base lg:text-lg">
                        After three years in the general contracting industry, I decided to take the leap and turn my welding passion into a business. In early 2025, I attended <strong className="text-blue-600">Arclabs Welding School</strong>, earned my <strong className="text-blue-600">AWS Certification</strong>, and officially launched Michaux Metalworks.
                      </p>
                      
                      <p className="text-sm md:text-base lg:text-lg">
                        Today, I'm proud to offer <strong className="text-gray-800">custom welding, fabrication, and repair services</strong> to clients across <strong className="text-gray-800">Charleston and the surrounding areas</strong>. My goal is simple: combine craftsmanship, reliability, and attention to detail to deliver welding solutions you can trust.
                      </p>
                    </div>
                  </div>
                </AnimatedElement>
              </div>

              {/* Credentials Cards */}
              <div className="mt-8 md:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <AnimatedElement delay={0.5} animation="fadeInUp">
                  <div className="bg-white bg-opacity-85 backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 text-center hover:shadow-xl transition-shadow duration-300 hover:bg-opacity-95">
                    <div className="bg-blue-100 w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                      <Icon icon="lucide:award" className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">AWS Certified</h3>
                    <p className="text-sm md:text-base text-gray-600">
                      American Welding Society certified professional ensuring quality and safety standards
                    </p>
                  </div>
                </AnimatedElement>

                <AnimatedElement delay={0.6} animation="fadeInUp">
                  <div className="bg-white bg-opacity-85 backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 text-center hover:shadow-xl transition-shadow duration-300 hover:bg-opacity-95">
                    <div className="bg-blue-100 w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                      <Icon icon="lucide:wrench" className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">Hands-On Experience</h3>
                    <p className="text-sm md:text-base text-gray-600">
                      Years of experience in equipment mechanics and general contracting
                    </p>
                  </div>
                </AnimatedElement>

                <AnimatedElement delay={0.7} animation="fadeInUp">
                  <div className="bg-white bg-opacity-85 backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 text-center hover:shadow-xl transition-shadow duration-300 hover:bg-opacity-95">
                    <div className="bg-blue-100 w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                      <Icon icon="lucide:shield-check" className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">Fully Insured</h3>
                    <p className="text-sm md:text-base text-gray-600">
                      Comprehensive insurance coverage providing peace of mind for every project
                    </p>
                  </div>
                </AnimatedElement>
              </div>

              {/* Call to Action Section */}
              <AnimatedElement delay={0.8} animation="fadeInUp">
                <div className="mt-8 md:mt-16 bg-gradient-to-r from-gray-700 to-gray-800 rounded-3xl shadow-2xl p-6 md:p-8 lg:p-12 text-center">
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4 md:mb-6">
                    Ready to Start Your Project?
                  </h2>
                  <p className="text-lg md:text-xl text-gray-300 mb-6 md:mb-8 max-w-2xl mx-auto">
                    Let's bring your vision to life with expert welding and fabrication services you can trust.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                    <motion.a 
                      href="tel:919-830-4514"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.2 }}
                      className="w-full sm:w-auto bg-[#f5f5dc] text-gray-800 hover:bg-[#e5e5c5] py-3 px-6 md:px-8 rounded-xl transition-colors duration-300 flex items-center justify-center gap-2 font-semibold shadow-lg text-sm md:text-base"
                    >
                      <Icon icon="lucide:phone" className="w-4 h-4 md:w-5 md:h-5" />
                      Call 919.830.4514
                    </motion.a>
                    <motion.a 
                      href="/#contact"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.2 }}
                      className="w-full sm:w-auto bg-transparent border-2 border-[#f5f5dc] text-[#f5f5dc] hover:bg-[#f5f5dc] hover:text-gray-800 py-3 px-6 md:px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 font-semibold text-sm md:text-base"
                    >
                      <Icon icon="lucide:mail" className="w-4 h-4 md:w-5 md:h-5" />
                      Get In Touch
                    </motion.a>
                  </div>
                </div>
              </AnimatedElement>
            </div>
          </div>
        </div>
        
        <Footer />
      </div>
    </div>
  );
};

export default AboutPage;