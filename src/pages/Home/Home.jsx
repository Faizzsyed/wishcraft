import React, { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import Navbar from '../../components/Navbar/Navbar';
import Hero from '../../components/Hero/Hero';
import LandingSections from '../../components/Landing/LandingSections';
import Footer from '../../components/Footer/Footer';
import Background from '../../components/Background/Background';
import './Home.css';

const Home = () => {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="home-container landing-page">
      <Background />
      <Navbar />
      <main>
        <Hero />
        <LandingSections />
        <Footer />
      </main>
    </div>
  );
};

export default Home;
