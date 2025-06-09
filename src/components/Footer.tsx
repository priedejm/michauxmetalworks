import React from "react";
import { motion } from "framer-motion";

const Footer: React.FC = () => {
  return (
    <motion.footer 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="bg-gray-800 text-white py-4 text-center"
    >
      <p>© 2023 Michaux Metalworks LLC. All rights reserved.</p>
    </motion.footer>
  );
};

export default Footer;