import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import './Cake.css';

const Cake = () => {
  const [isBlown, setIsBlown] = useState(false);

  const handleBlowCandles = () => {
    if (isBlown) return;
    setIsBlown(true);

    // Fire Confetti
    const duration = 5000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 7,
        angle: 60,
        spread: 80,
        origin: { x: 0 },
        colors: ['#FFD8A8', '#F4C2C2', '#ffffff']
      });
      confetti({
        particleCount: 7,
        angle: 120,
        spread: 80,
        origin: { x: 1 },
        colors: ['#FFD8A8', '#F4C2C2', '#ffffff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  return (
    <section id="end" className="cake-section">
      {/* Dark Overlay when candles are blown */}
      <div className={`dark-overlay ${isBlown ? 'active' : ''}`}></div>

      <div className="cake-container">
        
        <div className="cake">
          {/* Candle 1 */}
          <div className="candle candle-1">
            <div className={`flame ${isBlown ? 'blown-out' : ''}`}></div>
            <div className={`smoke ${isBlown ? 'active' : ''}`}></div>
          </div>
          
          {/* Candle 2 */}
          <div className="candle candle-2">
            <div className={`flame ${isBlown ? 'blown-out' : ''}`}></div>
            <div className={`smoke ${isBlown ? 'active' : ''}`}></div>
          </div>
          
          {/* Candle 3 */}
          <div className="candle candle-3">
            <div className={`flame ${isBlown ? 'blown-out' : ''}`}></div>
            <div className={`smoke ${isBlown ? 'active' : ''}`}></div>
          </div>

          <div className="cake-tier top-tier">
            <div className="drip-container">
              <div className="drip drip-1"></div>
              <div className="drip drip-2"></div>
              <div className="drip drip-3"></div>
              <div className="drip drip-4"></div>
              <div className="drip drip-5"></div>
            </div>
          </div>
          <div className="cake-tier bottom-tier">
            <div className="drip-container">
              <div className="drip drip-1"></div>
              <div className="drip drip-2"></div>
              <div className="drip drip-3"></div>
              <div className="drip drip-4"></div>
              <div className="drip drip-5"></div>
              <div className="drip drip-6"></div>
              <div className="drip drip-7"></div>
            </div>
          </div>
          <div className="cake-plate"></div>
        </div>

        <div className="action-area">
          <AnimatePresence mode="wait">
            {!isBlown ? (
              <motion.button 
                key="blow-btn"
                className="premium-glow-btn blow-btn"
                onClick={handleBlowCandles}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <span>Blow Candles</span>
                <div className="glow-effect"></div>
              </motion.button>
            ) : (
              <motion.div 
                key="wish-text"
                className="wish-text"
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.5, type: "spring" }}
              >
                <h2>Happy Birthday!</h2>
                <p>May all your wishes come true.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
};

export default Cake;
