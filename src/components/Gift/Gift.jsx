import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import './Gift.css';

const Gift = ({ onOpen, themeConfig }) => {
  const [isOpen, setIsOpen] = useState(false);
  const giftRef = useRef(null);

  const handleOpenGift = () => {
    if (isOpen) return;
    setIsOpen(true);
    if (onOpen) onOpen();

    // Fire premium confetti
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      const colors = themeConfig?.confettiColors || ['#FFD8A8', '#F4C2C2', '#ffffff'];

      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();

    // Scroll to next section after a delay
    setTimeout(() => {
      const nextSection = document.getElementById('timeline');
      if (nextSection) {
        nextSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
      }
    }, 2500);
  };

  return (
    <section id="gift" className="gift-section">
      <div className="gift-wrapper" ref={giftRef}>
        
        <motion.div 
          className="gift-instructions"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2>A Special Gift For You</h2>
          <p>Tap to open</p>
        </motion.div>

        <motion.div 
          className={`gift-container ${isOpen ? 'open' : ''}`}
          onClick={handleOpenGift}
          whileHover={!isOpen ? { scale: 1.05, y: -10 } : {}}
          whileTap={!isOpen ? { scale: 0.95 } : {}}
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ 
            type: "spring", 
            stiffness: 200, 
            damping: 15 
          }}
        >
          {/* Inner Glow when opened */}
          <AnimatePresence>
            {isOpen && (
              <motion.div 
                className="gift-glow"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 2 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          <div className="gift-box">
            <div className="gift-box-body">
              <div className="ribbon-vertical"></div>
              <div className="ribbon-horizontal"></div>
            </div>
            
            <motion.div 
              className="gift-lid"
              animate={isOpen ? { 
                y: -80, 
                rotateZ: 15,
                opacity: 0,
                transition: { duration: 0.8, ease: "easeOut" }
              } : {}}
            >
              <div className="ribbon-vertical-lid"></div>
              <div className="bow">
                <div className="bow-left"></div>
                <div className="bow-right"></div>
                <div className="bow-center"></div>
              </div>
            </motion.div>
          </div>
          
          <div className="gift-shadow"></div>
        </motion.div>

      </div>
    </section>
  );
};

export default Gift;
