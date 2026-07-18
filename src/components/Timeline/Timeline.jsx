import React from 'react';
import { motion } from 'framer-motion';
import './Timeline.css';

const timelineData = [
  {
    id: 1,
    date: 'August 15, 2023',
    title: 'The First Hello',
    description: 'The moment that started it all. A simple conversation that blossomed into something incredibly beautiful and unforgettable.',
    image: 'https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 2,
    date: 'October 10, 2023',
    title: 'A Night to Remember',
    description: 'Underneath the starlit sky, we laughed until our stomachs hurt. Those memories will forever be etched in time.',
    image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 3,
    date: 'February 14, 2024',
    title: 'Special Milestones',
    description: 'Celebrating our journey together. Every day feels like a beautiful dream when spent with the right person.',
    image: 'https://images.unsplash.com/photo-1517436073-3b1b1b427429?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 4,
    date: 'Today',
    title: 'Celebrating You',
    description: 'Wishing you the happiest of birthdays. Heres to creating a hundred more beautiful memories together.',
    image: 'https://images.unsplash.com/photo-1530103862676-de8892b125f4?q=80&w=600&auto=format&fit=crop'
  }
];

const TimelineCard = ({ item, index }) => {
  const isEven = index % 2 === 0;
  
  return (
    <div className={`timeline-item ${isEven ? 'left' : 'right'}`}>
      <div className="timeline-dot-wrapper">
        <motion.div 
          className="timeline-dot"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
        />
      </div>

      <motion.div 
        className="timeline-content glass-panel"
        initial={{ opacity: 0, x: isEven ? -50 : 50, y: 30 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        whileHover={{ y: -10, scale: 1.02 }}
      >
        <div className="timeline-image-wrapper">
          <img 
            src={item.image} 
            alt={item.title} 
            loading="lazy" 
            className="timeline-image"
          />
          <div className="timeline-date-badge">{item.date}</div>
        </div>
        
        <div className="timeline-text">
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </div>
      </motion.div>
    </div>
  );
};

const Timeline = ({ items }) => {
  const dataToRender = items && items.length > 0 ? items : timelineData;
  return (
    <section id="timeline" className="timeline-section">
      <motion.div 
        className="timeline-header"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <h2>Our Beautiful Journey</h2>
        <p>Moments that take my breath away</p>
      </motion.div>

      <div className="timeline-container">
        <motion.div 
          className="timeline-line"
          initial={{ height: 0 }}
          whileInView={{ height: '100%' }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
        
        {dataToRender.map((item, index) => (
          <TimelineCard key={item.id} item={item} index={index} />
        ))}
      </div>
    </section>
  );
};

export default Timeline;
