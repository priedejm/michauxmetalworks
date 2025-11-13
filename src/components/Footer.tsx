import React from "react";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";

const Footer: React.FC = () => {
  return (
    <motion.footer 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="bg-gray-900 text-white py-12"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-bold mb-4">MICHAUX METALWORKS</h3>
            <p className="text-gray-400 mb-4">
              Professional mobile welding and custom fabrication services with precision and quality.
            </p>
            <a href="https://instagram.com/michauxmetalworks" target="_blank" rel="noopener noreferrer" className="inline-block">
              <Icon icon="lucide:instagram" className="w-6 h-6" />
            </a>
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-400 hover:text-white transition-colors">Home</a></li>
              <li><a href="/#mobile-welding" className="text-gray-400 hover:text-white transition-colors">Mobile Welding</a></li>
              <li><a href="/#custom-fabrication" className="text-gray-400 hover:text-white transition-colors">Custom Fabrication</a></li>
              <li><a href="/gallery" className="text-gray-400 hover:text-white transition-colors">Gallery</a></li>
              <li><a href="/about" className="text-gray-400 hover:text-white transition-colors">About</a></li>
              <li><a href="/#contact" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-4">Contact Info</h3>
            <a 
              href="tel:919-830-4514" 
              className="flex items-center text-gray-400 hover:text-white transition-colors mb-2"
            >
              <Icon icon="lucide:phone" className="w-5 h-5 mr-2" />
              (919) 830-4514
            </a>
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
    </motion.footer>
  );
};

export default Footer;