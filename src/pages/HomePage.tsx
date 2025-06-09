import React from "react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";

const HomePage: React.FC = () => {
  const [currentSection, setCurrentSection] = React.useState<string>("home");
  const homeRef = React.useRef<HTMLDivElement>(null);
  const servicesRef = React.useRef<HTMLDivElement>(null);
  const mobileWeldingRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleScroll = () => {
      if (!mobileWeldingRef.current || !servicesRef.current || !homeRef.current) return;
      
      const mobileWeldingPosition = mobileWeldingRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Change background as soon as ANY part of Mobile Welding section enters viewport
      // This ensures immediate transition when you start seeing Mobile Welding
      if (mobileWeldingPosition.top < windowHeight) {
        setCurrentSection("mobileWelding");
      } else {
        setCurrentSection("home");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative">
      {/* Background Image Container - Positioned absolutely */}
      <div className="fixed top-0 left-0 w-full h-full z-[-1]">
        {currentSection === "home" && (
          <div className="absolute inset-0 w-full h-full bg-cover bg-center" 
               style={{ backgroundImage: "url('https://img.heroui.chat/image/landscape?w=1920&h=1080&u=michaux-aerial')" }} />
        )}
        {currentSection === "mobileWelding" && (
          <div className="absolute inset-0 w-full h-full bg-cover bg-center" 
               style={{ backgroundImage: "url('https://img.heroui.chat/image/places?w=1920&h=1080&u=michaux-welding')" }} />
        )}
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header/Navigation */}
        <div ref={homeRef}>
          <Navbar />
        </div>

        {/* Hero Section - Updated to account for navbar height */}
        <div className="flex flex-col items-center justify-between h-[calc(100vh-64px)] text-center py-4">
          <div></div> {/* Empty div for flex spacing */}
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="px-4"
          >
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white mb-2">MICHAUX</h1>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white">METALWORKS</h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row justify-between w-full max-w-4xl px-6 md:px-0 gap-6 sm:gap-0"
          >
            <div className="text-center sm:text-left">
              <button className="bg-[#f5f5dc] text-black py-2 px-6 rounded hover:bg-[#e5e5c5] transition-colors duration-300 w-60 sm:w-auto">
                Call 919.830.4514
              </button>
            </div>
            <div className="text-center sm:text-right">
              <button className="bg-[#f5f5dc] text-black py-2 px-6 rounded hover:bg-[#e5e5c5] transition-colors duration-300 w-60 sm:w-auto">
                Email Us
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6"
          >
            <a href="#services">
              <Icon icon="lucide:chevron-down" className="w-8 h-8 md:w-12 md:h-12 text-white animate-bounce" />
            </a>
          </motion.div>
        </div>

        {/* Services Section - remains unchanged */}
        <section id="services" ref={servicesRef} className="bg-white py-16">
          <AnimatedElement>
            <h2 className="text-5xl font-light text-gray-400 text-center mb-2">SERVICES</h2>
          </AnimatedElement>
          <AnimatedElement delay={0.2}>
            <div className="w-full flex justify-center mb-12">
              <div className="w-20 h-1 bg-blue-400"></div>
            </div>
          </AnimatedElement>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto px-6 md:px-4">
            {/* Service cards remain unchanged */}
            {/* Heavy Equipment & Fleet Repairs */}
            <AnimatedElement delay={0.3} animation="fadeInUp">
              <div className="bg-gray-100 pb-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=300&u=heavy-equipment" 
                  alt="Heavy Equipment" 
                  className="w-full h-60 object-cover rounded-t-lg"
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
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=300&u=trailer" 
                  alt="Trailer" 
                  className="w-full h-60 object-cover rounded-t-lg"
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
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=300&u=structural" 
                  alt="Structural" 
                  className="w-full h-60 object-cover rounded-t-lg"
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
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=300&u=industrial" 
                  alt="Industrial" 
                  className="w-full h-60 object-cover rounded-t-lg"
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
                <img 
                  src="https://img.heroui.chat/image/furniture?w=400&h=400&u=custom-table" 
                  alt="Custom Furniture" 
                  className="w-full h-60 object-cover rounded-t-lg"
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
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=300&u=painting" 
                  alt="Custom Painting" 
                  className="w-full h-60 object-cover rounded-t-lg"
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
        </section>

        {/* Mobile Welding Section with Different Background */}
        <div ref={mobileWeldingRef} id="mobile-welding" className="min-h-screen">
          <div className="h-20 bg-white"></div> {/* Spacer to ensure proper transition */}
          
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-[80vh]">
            <AnimatedElement animation="fadeInLeft" className="bg-[rgba(245,245,220,0.8)] p-8 md:p-12 flex items-center">
              <div>
                <h2 className="text-3xl font-bold mb-2">Mobile Welding</h2>
                <div className="w-20 h-1 bg-blue-400 mb-6"></div>
                <p className="text-gray-800 mb-6">
                  Mobile welding offers the flexibility of after-hours repairs to help minimize downtime on your machines. 
                  We understand how crucial it is to keep your equipment running, so our team is available after 
                  regular business hours to provide efficient, on-site welding services. Whether it's a last-minute repair or 
                  an urgent fix, we bring our fully equipped mobile units directly to your location, ensuring that your equipment 
                  gets back to work quickly and with minimal disruption to your operations.
                </p>
              </div>
            </AnimatedElement>
            <div></div> {/* Empty div to allow background image to show */}
          </div>
        </div>
          
        {/* Projects Section - Updated with closer blue bar */}
        <section id="projects" className="bg-[#f5f5dc] py-16">
          <AnimatedElement>
            <h2 className="text-5xl font-light text-gray-400 text-center mb-2">PROJECTS</h2>
          </AnimatedElement>
          <AnimatedElement delay={0.2}>
            <div className="w-full flex justify-center mb-12">
              <div className="w-20 h-1 bg-blue-400"></div>
            </div>
          </AnimatedElement>
          
          <div className="max-w-6xl mx-auto px-6 md:px-4">
            <div className="columns-2 md:columns-3 gap-4">
              <AnimatedElement delay={0.3} animation="zoomIn" className="mb-4">
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=300&u=project-1" 
                  alt="Project 1" 
                  className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                />
              </AnimatedElement>
              <AnimatedElement delay={0.4} animation="zoomIn" className="mb-4">
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=500&u=project-2" 
                  alt="Project 2" 
                  className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                />
              </AnimatedElement>
              <AnimatedElement delay={0.5} animation="zoomIn" className="mb-4">
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=350&u=project-3" 
                  alt="Project 3" 
                  className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                />
              </AnimatedElement>
              <AnimatedElement delay={0.6} animation="zoomIn" className="mb-4">
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=250&u=project-4" 
                  alt="Project 4" 
                  className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                />
              </AnimatedElement>
              <AnimatedElement delay={0.7} animation="zoomIn" className="mb-4">
                <img 
                  src="https://img.heroui.chat/image/places?w=400&h=400&u=project-5" 
                  alt="Project 5" 
                  className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                />
              </AnimatedElement>
            </div>
          </div>
        </section>

        {/* Custom Fabrication Section - Updated for better mobile layout */}
        <section id="custom-fabrication" className="bg-white py-16">
          <div className="max-w-6xl mx-auto px-6 md:px-4">
            {/* Header and description - now appears first on all devices */}
            <AnimatedElement animation="fadeInUp" className="mb-8 md:mb-0">
              <div className="md:max-w-md">
                <h2 className="text-3xl font-bold mb-2">Custom Fabrication</h2>
                <div className="w-20 h-1 bg-blue-400 mb-6"></div>
                <p className="text-gray-800 mb-8 md:mb-0">
                  Custom fabrication provides tailored solutions designed to meet your specific project needs with precision and quality. We work closely with you to bring your ideas to life—whether it's building unique components, modifying existing structures, or creating one-of-a-kind pieces from the ground up. With a focus on durability, functionality, and craftsmanship, we deliver custom-built results that align with your vision and stand up to real-world demands.
                </p>
              </div>
            </AnimatedElement>
            
            {/* Grid layout for desktop, stacked for mobile */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Empty div for desktop layout spacing */}
              <div className="hidden md:block"></div>
              
              {/* Images - now appears below text on mobile */}
              <AnimatedElement animation="fadeInUp" delay={0.3}>
                <div className="columns-2 gap-4">
                  <div className="mb-4">
                    <img 
                      src="https://img.heroui.chat/image/places?w=400&h=300&u=fab-1" 
                      alt="Fabrication 1" 
                      className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>
                  <div className="mb-4">
                    <img 
                      src="https://img.heroui.chat/image/places?w=400&h=500&u=fab-2" 
                      alt="Fabrication 2" 
                      className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>
                  <div className="mb-4">
                    <img 
                      src="https://img.heroui.chat/image/places?w=400&h=400&u=fab-3" 
                      alt="Fabrication 3" 
                      className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>
                  <div className="mb-4">
                    <img 
                      src="https://img.heroui.chat/image/places?w=400&h=250&u=fab-4" 
                      alt="Fabrication 4" 
                      className="w-full object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>
                </div>
              </AnimatedElement>
            </div>
          </div>
        </section>

        {/* Contact Section - unchanged */}
        <section id="contact" className="bg-white py-16">
          <AnimatedElement>
            <h2 className="text-5xl font-light text-gray-400 text-center mb-2">Reach Out</h2>
          </AnimatedElement>
          <AnimatedElement delay={0.2}>
            <div className="w-full flex justify-center mb-12">
              <div className="w-20 h-1 bg-blue-400"></div>
            </div>
          </AnimatedElement>
          
          <div className="max-w-6xl mx-auto px-6 md:px-4 flex flex-col md:flex-row gap-8">
            {/* Left Column - Contact Info */}
            <AnimatedElement delay={0.3} animation="fadeInLeft" className="w-full md:w-1/2">
              <h3 className="text-3xl font-bold mb-4">Contact Us</h3>
              <p className="text-gray-700 mb-8">
                Have a project in mind or need a repair? Fill out the form below and we'll get back to you as soon as possible. We provide free estimates and consultations for all your metalworking needs.
              </p>
              
              {/* Contact Cards */}
              <div className="space-y-4">
                {/* Phone Card */}
                <div className="bg-white rounded-lg shadow-md p-4 flex items-center">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <Icon icon="lucide:phone" className="text-blue-500 w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold">Phone</h4>
                    <p>(919) 830-4514</p>
                  </div>
                </div>
                
                {/* Email Card */}
                <div className="bg-white rounded-lg shadow-md p-4 flex items-center">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <Icon icon="lucide:mail" className="text-blue-500 w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold">Email</h4>
                    <p>michauxmetalworks@gmail.com</p>
                  </div>
                </div>
                
                {/* Instagram Card */}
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
            
            {/* Right Column - Contact Form */}
            <AnimatedElement delay={0.4} animation="fadeInRight" className="w-full md:w-1/2">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <form className="space-y-4">
                  <div>
                    <input 
                      type="text" 
                      placeholder="Name*" 
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow"
                    />
                  </div>
                  <div>
                    <input 
                      type="email" 
                      placeholder="Email*" 
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow"
                    />
                  </div>
                  <div>
                    <input 
                      type="tel" 
                      placeholder="Phone (optional)" 
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow"
                    />
                  </div>
                  <div>
                    <textarea 
                      placeholder="Message*" 
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg h-32 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-shadow"
                    ></textarea>
                  </div>
                  <button 
                    type="submit" 
                    className="w-full p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </AnimatedElement>
          </div>
        </section>

        {/* Footer - unchanged */}
        <footer className="bg-gray-900 text-white py-12">
          <div className="max-w-6xl mx-auto px-6 md:px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              {/* Company Info */}
              <div>
                <h3 className="text-2xl font-bold mb-4">MICHAUX METALWORKS</h3>
                <p className="text-gray-400 mb-4">
                  Professional mobile welding and custom fabrication services with precision and quality.
                </p>
                <a href="https://instagram.com/michauxmetalworks" target="_blank" rel="noopener noreferrer" className="inline-block">
                  <Icon icon="lucide:instagram" className="w-6 h-6" />
                </a>
              </div>
              
              {/* Quick Links */}
              <div>
                <h3 className="text-xl font-bold mb-4">Quick Links</h3>
                <ul className="space-y-2">
                  <li><a href="/" className="text-gray-400 hover:text-white transition-colors">Home</a></li>
                  <li><a href="#mobile-welding" className="text-gray-400 hover:text-white transition-colors">Mobile Welding</a></li>
                  <li><a href="#custom-fabrication" className="text-gray-400 hover:text-white transition-colors">Custom Fabrication</a></li>
                  <li><a href="/gallery" className="text-gray-400 hover:text-white transition-colors">Gallery</a></li>
                  <li><a href="#contact" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                </ul>
              </div>
              
              {/* Contact Info */}
              <div>
                <h3 className="text-xl font-bold mb-4">Contact Info</h3>
                <p className="flex items-center text-gray-400 mb-2">
                  <Icon icon="lucide:phone" className="w-5 h-5 mr-2" />
                  (919) 830-4514
                </p>
                <p className="flex items-center text-gray-400">
                  <Icon icon="lucide:mail" className="w-5 h-5 mr-2" />
                  michauxmetalworks@gmail.com
                </p>
              </div>
            </div>
            
            <div className="border-t border-gray-800 pt-8 text-center text-gray-500">
              <p>© 2025 Michaux Metalworks LLC. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;