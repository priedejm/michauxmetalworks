// HomePage.tsx - Updated with dynamic image loading
import React from "react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";
import { ref, onValue, update } from "firebase/database";
import { db } from '../firebase';
import { OptimizedImage, BackgroundImageCarousel } from '../components/OptimizedImage';
import useWebsiteImages from '../hooks/useWebsiteImages';

const HomePage: React.FC = () => {
  const homeRef = React.useRef<HTMLDivElement>(null);
  const servicesRef = React.useRef<HTMLDivElement>(null);
  const mobileWeldingRef = React.useRef<HTMLDivElement>(null);
  const projectsRef = React.useRef<HTMLDivElement>(null);
  const customFabRef = React.useRef<HTMLDivElement>(null);
  const contactRef = React.useRef<HTMLDivElement>(null);

  // Load dynamic images from server
  const { images: websiteImages, loading: imagesLoading, error: imagesError } = useWebsiteImages();

  // State variables
  const [currentImageIndex, setCurrentImageIndex] = React.useState<number>(0);
  const [hoveredProjectIndex, setHoveredProjectIndex] = React.useState<number | null>(null);
  const [projectSlideIndexes, setProjectSlideIndexes] = React.useState<number[]>([]);
  const projectIntervals = React.useRef<Record<number, NodeJS.Timeout>>({});

  // Form state and validation
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [errors, setErrors] = React.useState({
    name: false,
    email: false,
    message: false
  });
  const [loading, setLoading] = React.useState(false);
  const [submitSuccess, setSubmitSuccess] = React.useState(false);
  
  // Image modal state
  const [selectedImageIndex, setSelectedImageIndex] = React.useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // Initialize project slide indexes when projects load
  React.useEffect(() => {
    if (websiteImages?.projects) {
      setProjectSlideIndexes(websiteImages.projects.map(() => 0));
    }
  }, [websiteImages?.projects]);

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

  // Auto-carousel effect for mobile welding images
  React.useEffect(() => {
    if (!websiteImages?.mobileWeldingSlideshow?.length) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        (prevIndex + 1) % websiteImages.mobileWeldingSlideshow.length
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [websiteImages?.mobileWeldingSlideshow?.length]);

  // Project slideshow functions
  const startProjectSlideshow = (index: number) => {
    if (!websiteImages?.projects?.[index] || projectIntervals.current[index] || websiteImages.projects[index].images.length <= 1) return;

    projectIntervals.current[index] = setInterval(() => {
      setProjectSlideIndexes((prev) => {
        const updated = [...prev];
        updated[index] = (updated[index] + 1) % websiteImages.projects[index].images.length;
        return updated;
      });
    }, 1500);
  };

  const stopProjectSlideshow = (index: number) => {
    if (projectIntervals.current[index]) {
      clearInterval(projectIntervals.current[index]);
      delete projectIntervals.current[index];
    }
    setProjectSlideIndexes((prev) => {
      const updated = [...prev];
      updated[index] = 0;
      return updated;
    });
  };

  // Cleanup intervals on unmount
  React.useEffect(() => {
    return () => {
      Object.values(projectIntervals.current).forEach(clearInterval);
    };
  }, []);

  // Form handling functions
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const { name, email, message } = formData;
    const newErrors = {
      name: !name,
      email: !email,
      message: !message
    };
    setErrors(newErrors);
    return !Object.values(newErrors).includes(true);
  };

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
    if (selectedImageIndex !== null && websiteImages?.customFabrication) {
      setSelectedImageIndex((selectedImageIndex + 1) % websiteImages.customFabrication.length);
    }
  };

  const prevImage = () => {
    if (selectedImageIndex !== null && websiteImages?.customFabrication) {
      setSelectedImageIndex(selectedImageIndex === 0 ? websiteImages.customFabrication.length - 1 : selectedImageIndex - 1);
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
  }, [isModalOpen, selectedImageIndex]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const countRef = ref(db, 'websiteCountMichaux');
      let currentCount = 0;

      await new Promise<void>((resolve) => {
        onValue(countRef, (snapshot) => {
          currentCount = snapshot.val() || 0;
          resolve();
        }, { onlyOnce: true });
      });

      fetch('https://ludoapi-2024.onrender.com/contactEmailMichaux', {
        method: 'POST',
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          passphrase: "huyter",
          name: formData.name,
          email: formData.email,
          number: formData.phone,
          subject: `Someone is trying to contact you! #${currentCount}`,
          content: formData.message
        }),
      }).catch(error => {
        console.error('Error sending message:', error);
      });

      const updates: any = {};
      updates['/websiteCountMichaux'] = currentCount + 1;
      await update(ref(db), updates);
    } catch (error) {
      console.error('Error with Firebase:', error);
    }

    setTimeout(() => {
      setLoading(false);
      setSubmitSuccess(true);
      
      setFormData({ name: '', email: '', phone: '', message: '' });
      setErrors({ name: false, email: false, message: false });
      
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 3000);
    }, 1000);
  };

  return (
    <div className="relative w-full" style={{touchAction: 'pan-y pinch-zoom'}}>
      {/* Fixed Background */}
      <div className="fixed top-0 left-0 w-full h-full z-[-1]">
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

      <div className="relative z-10 w-full">
        <div ref={homeRef}>
          <Navbar />
        </div>

        {/* Hero Section */}
        <div className="relative h-[calc(100vh-80px)] sm:h-[calc(100vh-100px)] md:h-[calc(100vh-120px)] lg:h-[calc(100vh-125px)] text-center w-full">
          <div className="absolute top-[45%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="px-4 text-center w-full"
            >
              <OptimizedImage
                src="/assets/logos/logo3.webp"
                alt="Michaux Metalworks Logo"
                className="w-[60vw] sm:w-[52.5vw] max-w-[40rem] min-w-[300px] sm:min-w-[275px] mx-auto h-auto mb-4"
                priority={true}
              />
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="text-white text-lg md:text-xl lg:text-2xl font-medium tracking-wide mb-8 drop-shadow-lg"
                style={{ textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)' }}
              >
                Serving Charleston county and surrounding areas
              </motion.p>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col sm:flex-row justify-center items-center gap-4"
              >
                <a 
                  href="tel:919-830-4514" 
                  className="bg-[#f5f5dc] hover:bg-[#e5e5c5] text-black py-3 px-6 rounded-lg transition-colors duration-300 flex items-center gap-2 font-medium"
                >
                  <Icon icon="lucide:phone" className="w-5 h-5" />
                  Call 919.830.4514
                </a>
                <a 
                  href="#contact" 
                  className="bg-[#f5f5dc] hover:bg-[#e5e5c5] text-black py-3 px-6 rounded-lg transition-colors duration-300 flex items-center gap-2 font-medium"
                >
                  <Icon icon="lucide:mail" className="w-5 h-5" />
                  Email Us
                </a>
              </motion.div>
            </motion.div>
          </div>

          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <a href="#services">
                <Icon icon="lucide:chevron-down" className="w-8 h-8 md:w-12 md:h-12 text-white animate-bounce" />
              </a>
            </motion.div>
          </div>
        </div>

        {/* Services Section - Now with Dynamic Images */}
        <section id="services" ref={servicesRef} className="bg-white py-16 w-full">
          <AnimatedElement>
            <h2 className="text-5xl font-light text-gray-400 text-center mb-2">SERVICES</h2>
          </AnimatedElement>
          <AnimatedElement delay={0.2}>
            <div className="w-full flex justify-center mb-12">
              <div className="w-20 h-1 bg-blue-400"></div>
            </div>
          </AnimatedElement>
          
          <div className="max-w-6xl mx-auto px-6 md:px-4 w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
              {/* Heavy Equipment & Fleet Repairs */}
              <AnimatedElement delay={0.3} animation="fadeInUp">
                <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <OptimizedImage
                    src={websiteImages?.services.heavyEquipment || '/assets/equipmentRepair2.webp'}
                    alt="Heavy Equipment"
                    className="w-full h-60 rounded-t-lg"
                  />
                  <h3 className="text-center text-blue-400 font-medium mt-4 mb-2">HEAVY EQUIPMENT & FLEET REPAIRS</h3>
                  <ul className="list-disc pl-10 pr-4">
                    <li>Heavy Equipment Repair</li>
                    <li>Farm Equipment Repairs</li>
                    <li>Undercarriage Repair</li>
                    <li>Dump Truck Bed Repairs</li>
                    <li>Fleet Repairs</li>
                  </ul>
                </div>
              </AnimatedElement>
              
              {/* Trailer & Marine Repairs */}
              <AnimatedElement delay={0.4} animation="fadeInUp">
                <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <OptimizedImage
                    src={websiteImages?.services.trailerMarine || '/assets/DT 2.jpg'}
                    alt="Trailer"
                    className="w-full h-60 rounded-t-lg"
                  />
                  <h3 className="text-center text-blue-400 font-medium mt-4 mb-2">TRAILER & MARINE REPAIRS</h3>
                  <ul className="list-disc pl-10 pr-4">
                    <li>Trailer Fabrication and Repair</li>
                    <li>Boat Trailer Repairs</li>
                    <li>Marine / Dock Repairs</li>
                  </ul>
                </div>
              </AnimatedElement>
              
              {/* Structural & Fabrication Services */}
              <AnimatedElement delay={0.5} animation="fadeInUp">
                <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <OptimizedImage
                    src={websiteImages?.services.structural || '/assets/Embed.webp'}
                    alt="Structural"
                    className="w-full h-60 rounded-t-lg"
                  />
                  <h3 className="text-center text-blue-400 font-medium mt-4 mb-2">STRUCTURAL & FABRICATION SERVICES</h3>
                  <ul className="list-disc pl-10 pr-4">
                    <li>Bollard w/ Baseplate Supply</li>
                    <li>Embed Edge Angle Supply</li>
                    <li>Custom Skid Builds</li>
                    <li>Custom Tooling</li>
                  </ul>
                </div>
              </AnimatedElement>
              
              {/* Industrial & Specialty Repairs */}
              <AnimatedElement delay={0.6} animation="fadeInUp">
                <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <OptimizedImage
                    src={websiteImages?.services.industrial || '/assets/industrial.webp'}
                    alt="Industrial"
                    className="w-full h-60 rounded-t-lg"
                  />
                  <h3 className="text-center text-blue-400 font-medium mt-4 mb-2">INDUSTRIAL & SPECIALTY REPAIRS</h3>
                  <ul className="list-disc pl-10 pr-4">
                    <li>Dumpster / Roll-Off Repairs</li>
                    <li>Rust Repair / Replacement</li>
                    <li>Oxygen Acetylene Cutting</li>
                    <li>Shooting Range Maintenance / Target Supply</li>
                  </ul>
                </div>
              </AnimatedElement>
              
              {/* Custom Furniture */}
              <AnimatedElement delay={0.7} animation="fadeInUp">
                <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <OptimizedImage
                    src={websiteImages?.services.furniture || '/assets/MM Side Table.jpeg'}
                    alt="Custom Furniture"
                    className="w-full h-60 rounded-t-lg"
                  />
                  <h3 className="text-center text-blue-400 font-medium mt-4 mb-2">CUSTOM FURNITURE</h3>
                  <ul className="list-disc pl-10 pr-4">
                    <li>Handcrafted Steel & Wood Furniture</li>
                    <li>Custom Tables & Benches</li>
                    <li>Industrial-Style Shelving Units</li>
                    <li>Built-to-Spec Tables</li>
                  </ul>
                </div>
              </AnimatedElement>
              
              {/* Custom Painting */}
              <AnimatedElement delay={0.8} animation="fadeInUp">
                <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <OptimizedImage
                    src={websiteImages?.services.painting || '/assets/painting.JPG'}
                    alt="Custom Painting"
                    className="w-full h-60 rounded-t-lg"
                  />
                  <h3 className="text-center text-blue-400 font-medium mt-4 mb-2">CUSTOM PAINTING</h3>
                  <ul className="list-disc pl-10 pr-4">
                    <li>Industrial Equipment Painting</li>
                    <li>Fleet & Machinery Repaints</li>
                    <li>Protective Coatings & Priming</li>
                    <li>Rust Prevention & Surface Prep</li>
                    <li>Custom Color Matching & Finishes</li>
                  </ul>
                </div>
              </AnimatedElement>
            </div>
          </div>
        </section>

        {/* Mobile Welding Section - Now with Dynamic Images */}
        {websiteImages?.mobileWeldingSlideshow && (
          <BackgroundImageCarousel
            images={websiteImages.mobileWeldingSlideshow}
            currentIndex={currentImageIndex}
            className="min-h-screen w-full"
          >
            <section id="mobile-welding" ref={mobileWeldingRef} className="w-full">
              <div className="relative z-10 min-h-screen flex items-center justify-center md:justify-start pt-2 md:pt-0 w-full">
                <div className="w-full flex justify-center md:justify-start">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center w-full">
                    <AnimatedElement animation="fadeInLeft">
                      <div className="bg-white bg-opacity-75 rounded-lg md:rounded-r-lg shadow-lg p-6 md:p-10 max-w-[90%] md:max-w-2xl mx-auto md:mx-0">
                        <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 md:mb-6 text-gray-800">Mobile Welding</h2>
                        <div className="w-16 h-1 bg-blue-400 mx-auto mb-6 md:mb-8"></div>
                        <p className="text-base md:text-xl text-gray-700 text-center leading-relaxed mb-6 md:mb-8">
                          Mobile welding offers the flexibility of after-hours repairs to help minimize downtime on your machines. 
                          We understand how crucial it is to keep your equipment running, so our team is available after 
                          regular business hours to provide efficient, on-site welding services. Whether it's a last-minute repair or 
                          an urgent fix, we bring our fully equipped mobile units directly to your location, ensuring that your equipment 
                          gets back to work quickly and with minimal disruption to your operations.
                        </p>
                        
                        {/* Carousel indicators */}
                        <div className="flex justify-center space-x-2">
                          {websiteImages.mobileWeldingSlideshow.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                                index === currentImageIndex ? 'bg-blue-400' : 'bg-gray-400'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </AnimatedElement>

                    <div></div>
                  </div>
                </div>
              </div>
            </section>
          </BackgroundImageCarousel>
        )}

        {/* Custom Fabrication Section - Now with Dynamic Images */}
        <section id="custom-fabrication" ref={customFabRef} className="bg-white py-16 w-full">
          <div className="max-w-6xl mx-auto px-6 md:px-4 w-full">
            <div className="hidden md:block w-full">
              <AnimatedElement animation="fadeInUp" className="float-right ml-0 mb-8">
                <div className="bg-white bg-opacity-75 rounded-lg shadow-lg p-10 w-[400px]">
                  <h2 className="text-5xl font-bold text-center mb-6 text-gray-800">Custom Fabrication</h2>
                  <div className="w-16 h-1 bg-blue-400 mx-auto mb-8"></div>
                  <p className="text-xl text-gray-700 text-center leading-relaxed">
                    Custom fabrication provides tailored solutions designed to meet your specific project needs with precision and quality. We work closely with you to bring your ideas to life—whether it's building unique components, modifying existing structures, or creating one-of-a-kind pieces from the ground up.
                  </p>
                </div>
              </AnimatedElement>
              
              <AnimatedElement animation="fadeInUp" delay={0.3}>
                <div className="columns-2 lg:columns-3 gap-4 mr-[420px]">
                  {websiteImages?.customFabrication?.map((imageSrc, index) => (
                    <div key={index} className="mb-4">
                      <OptimizedImage
                        src={imageSrc}
                        alt={`Custom Fabrication ${index + 1}`}
                        className="w-full rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                        onClick={() => openImageModal(index)}
                      />
                    </div>
                  ))}
                </div>
                <div className="clear-both"></div>
              </AnimatedElement>
            </div>

            <div className="block md:hidden w-full">
              <AnimatedElement animation="fadeInUp">
                <h2 className="text-3xl font-bold mb-2">Custom Fabrication</h2>
                <div className="w-20 h-1 bg-blue-400 mb-6"></div>
                <p className="text-gray-800 leading-relaxed mb-8">
                  Custom fabrication provides tailored solutions designed to meet your specific project needs with precision and quality.
                </p>
              </AnimatedElement>
              
              <AnimatedElement animation="fadeInUp" delay={0.3}>
                <div className="columns-2 gap-4">
                  {websiteImages?.customFabrication?.slice(0, 6).map((imageSrc, index) => (
                    <div key={index} className="mb-4">
                      <OptimizedImage
                        src={imageSrc}
                        alt={`Custom Fabrication ${index + 1}`}
                        className="w-full rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                        onClick={() => openImageModal(index)}
                      />
                    </div>
                  ))}
                </div>
              </AnimatedElement>
            </div>
          </div>
        </section>

        {/* Projects Section - Now with Dynamic Projects */}
        <section id="projects" ref={projectsRef} className="bg-[#f5f5dc] py-16 w-full">
          <AnimatedElement>
            <h2 className="text-5xl font-light text-gray-400 text-center mb-2">PROJECTS</h2>
          </AnimatedElement>
          <AnimatedElement delay={0.2}>
            <div className="w-full flex justify-center mb-12">
              <div className="w-20 h-1 bg-blue-400"></div>
            </div>
          </AnimatedElement>
          
          <div className="max-w-6xl mx-auto px-6 md:px-4 w-full">
            <div className="columns-2 md:columns-3 gap-4">
              {websiteImages?.projects?.map((project, index) => (
                <AnimatedElement 
                  key={project.id} 
                  delay={0.3 + index * 0.1} 
                  animation="zoomIn" 
                  className="mb-4"
                >
                  <div
                    className="relative group cursor-pointer"
                    onMouseEnter={() => {
                      setHoveredProjectIndex(index);
                      startProjectSlideshow(index);
                    }}
                    onMouseLeave={() => {
                      setHoveredProjectIndex(null);
                      stopProjectSlideshow(index);
                    }}
                    onClick={() => project.instagramLink && window.open(project.instagramLink, '_blank')}
                  >
                    {project.images.length > 0 && (
                      <OptimizedImage
                        src={project.images[projectSlideIndexes[index] || 0]}
                        alt={project.title}
                        className="w-full rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                      />
                    )}
                    
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 rounded-lg">
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="bg-white bg-opacity-90 px-3 py-1 rounded-full text-xs font-medium text-gray-800">
                          {project.instagramLink ? 'View Project' : project.title}
                        </div>
                      </div>
                    </div>
                    
                    {project.images.length > 1 && (
                      <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full">
                        {(projectSlideIndexes[index] || 0) + 1}/{project.images.length}
                      </div>
                    )}
                  </div>
                </AnimatedElement>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" ref={contactRef} className="bg-white py-16 w-full">
          <AnimatedElement>
            <h2 className="text-5xl font-light text-gray-400 text-center mb-2">Reach Out</h2>
          </AnimatedElement>
          <AnimatedElement delay={0.2}>
            <div className="w-full flex justify-center mb-12">
              <div className="w-20 h-1 bg-blue-400"></div>
            </div>
          </AnimatedElement>
          
          <div className="max-w-6xl mx-auto px-6 md:px-4 w-full">
            <div className="flex flex-col md:flex-row gap-8 w-full">
              <AnimatedElement delay={0.3} animation="fadeInLeft" className="w-full md:w-1/2">
                <h3 className="text-3xl font-bold mb-4">Contact Us</h3>
                <p className="text-gray-700 mb-8">
                  Have a project in mind or need a repair? Fill out the form below and we'll get back to you as soon as possible.
                </p>
                
                <div className="space-y-4">
                  <div className="bg-white rounded-lg shadow-md p-4 flex items-center">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Icon icon="lucide:phone" className="text-blue-500 w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold">Phone</h4>
                      <p>(919) 830-4514</p>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-4 flex items-center">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Icon icon="lucide:mail" className="text-blue-500 w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold">Email</h4>
                      <p>michauxmetalworks@gmail.com</p>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-4 flex items-center">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Icon icon="lucide:instagram" className="text-blue-500 w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold">Instagram</h4>
                      <p>@michauxmetalworks</p>
                    </div>
                  </div>
                </div>
              </AnimatedElement>
              
              <AnimatedElement delay={0.4} animation="fadeInRight" className="w-full md:w-1/2">
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <div className="space-y-4">
                    <div>
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Name*" 
                        required
                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow ${
                          errors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    <div>
                      <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Email*" 
                        required
                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    <div>
                      <input 
                        type="tel" 
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Phone (optional)" 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow"
                      />
                    </div>
                    <div>
                      <textarea 
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Message*" 
                        required
                        className={`w-full p-3 border rounded-lg h-32 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow ${
                          errors.message ? 'border-red-500' : 'border-gray-300'
                        }`}
                      ></textarea>
                    </div>
                    <button 
                      onClick={handleSubmit}
                      disabled={loading || submitSuccess}
                      className={`w-full p-3 rounded-lg transition-all duration-300 disabled:cursor-not-allowed ${
                        submitSuccess 
                          ? 'bg-green-500 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50'
                      }`}
                    >
                      {loading ? 'Sending...' : submitSuccess ? 'Success!' : 'Send Message'}
                    </button>
                  </div>
                </div>
              </AnimatedElement>
            </div>
          </div>
        </section>

        <Footer />

        {/* Image Modal */}
        {isModalOpen && selectedImageIndex !== null && websiteImages?.customFabrication && (
          <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
            <button
              onClick={closeImageModal}
              className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors duration-200 z-10"
            >
              <Icon icon="lucide:x" className="w-8 h-8" />
            </button>

            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 transition-colors duration-200 z-10"
            >
              <Icon icon="lucide:chevron-left" className="w-12 h-12" />
            </button>

            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 transition-colors duration-200 z-10"
            >
              <Icon icon="lucide:chevron-right" className="w-12 h-12" />
            </button>

            <div className="relative w-[90vw] h-[90vh] flex items-center justify-center">
              <OptimizedImage
                src={websiteImages.customFabrication[selectedImageIndex]}
                alt={`Custom Fabrication ${selectedImageIndex + 1}`}
                className="max-w-full max-h-full rounded-lg"
                style={{ objectFit: 'contain' }}
                priority={true}
              />
            </div>

            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black bg-opacity-50 px-3 py-1 rounded-full">
              {selectedImageIndex + 1} / {websiteImages.customFabrication.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;