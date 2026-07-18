import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import './Letter.css';



const TypewriterText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (isInView) {
      let i = 0;
      const intervalId = setInterval(() => {
        setDisplayedText(text.slice(0, i + 1));
        i++;
        if (i >= text.length) {
          clearInterval(intervalId);
        }
      }, 30); // Typing speed
      return () => clearInterval(intervalId);
    }
  }, [isInView, text]);

  return (
    <div ref={ref} className="typewriter-text">
      {displayedText}
      <span className="cursor" />
    </div>
  );
};

const FloatingParticles = ({ icon }) => {
  // Generate random particles
  const particles = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    animationDuration: Math.random() * 10 + 10,
    animationDelay: Math.random() * 5,
    scale: Math.random() * 0.5 + 0.5
  }));

  return (
    <div className="hearts-container">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="floating-heart"
          style={{
            left: `${particle.left}%`,
            animationDuration: `${particle.animationDuration}s`,
            animationDelay: `${particle.animationDelay}s`,
            transform: `scale(${particle.scale})`
          }}
        >
          {icon || '❤️'}
        </div>
      ))}
    </div>
  );
};

const Letter = ({ greeting, message, signoff, themeConfig }) => {
  const fullText = `${greeting || ''}\n\n${message || ''}\n\n${signoff || ''}`;

  return (
    <section id="letter" className="letter-section">
      <FloatingParticles icon={themeConfig?.particleIcon} />
      
      <motion.div 
        className="letter-wrapper paper-texture"
        initial={{ opacity: 0, y: 50, rotateX: 20 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, type: "spring", stiffness: 100 }}
      >
        <div className="letter-content">
          <TypewriterText text={fullText} />
        </div>
      </motion.div>
    </section>
  );
};

export default Letter;
