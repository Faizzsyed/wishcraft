import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HiPause, HiPlay } from 'react-icons/hi';
import './Hero.css';

const VIDEO_SRC = '/videos/wishcraft-hero.mp4';
const POSTER_SRC = '/images/wishcraft-hero-poster.jpg';

const Hero = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [videoAvailable, setVideoAvailable] = useState(false);
  const [posterAvailable, setPosterAvailable] = useState(false);
  const [isPaused, setIsPaused] = useState(Boolean(shouldReduceMotion));


  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    if (shouldReduceMotion) {
      setVideoAvailable(false);
      setPosterAvailable(false);
      setIsPaused(true);
      return undefined;
    }

    const checkMediaAsset = async (url) => {
      try {
        const response = await fetch(url, { method: 'HEAD', signal: controller.signal });
        return response.ok;
      } catch {
        return false;
      }
    };

    Promise.all([checkMediaAsset(VIDEO_SRC), checkMediaAsset(POSTER_SRC)]).then(([hasVideo, hasPoster]) => {
      if (!isMounted) return;
      setVideoAvailable(hasVideo);
      setPosterAvailable(hasPoster);
      if (!hasVideo) setIsPaused(true);
    });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [shouldReduceMotion]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || shouldReduceMotion || !videoAvailable) return undefined;

    video.play().catch(() => setIsPaused(true));

    const handleVisibility = () => {
      if (document.hidden) {
        video.pause();
      } else if (!isPaused) {
        video.play().catch(() => setIsPaused(true));
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isPaused, shouldReduceMotion, videoAvailable]);

  const scrollToOccasions = () => {
    document.querySelector('#occasions')?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPaused(false)).catch(() => setIsPaused(true));
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <section id="home" className="hero-section landing-hero" aria-labelledby="hero-title">
      <div className="hero-shell">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <p className="section-eyebrow">Personalized Digital Letters</p>
          <h1 id="hero-title" className="hero-heading">
            Turn your feelings into
            <span className="hero-heading__accent">an unforgettable experience</span>
          </h1>
          <p className="hero-subtext">
            Create a private interactive letter using your words, up to five photos, music, beautiful themes and a shareable link.
          </p>
          <div className="hero-actions" aria-label="Primary actions">
            <button className="premium-glow-btn" onClick={() => navigate('/create')}>
              <span>Create My Letter</span>
              <div className="glow-effect" />
            </button>
            <button type="button" className="secondary-hero-btn" onClick={scrollToOccasions}>
              Explore Occasions
            </button>
          </div>
        </motion.div>

        <motion.div
          className="hero-video-card"
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12, ease: 'easeOut' }}
        >
          <div className="hero-video-fallback" style={posterAvailable ? { '--hero-poster': `url(${POSTER_SRC})` } : undefined} aria-hidden="true">
            <div className="fallback-letter-card">
              <span>WishCraft</span>
              <strong>A letter becomes an experience</strong>
              <i />
            </div>
          </div>
          {videoAvailable && (
            <video
              ref={videoRef}
              className="hero-video"
              src={VIDEO_SRC}
              poster={posterAvailable ? POSTER_SRC : undefined}
              autoPlay={!shouldReduceMotion}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoAvailable(false)}
              onPause={() => setIsPaused(true)}
              onPlay={() => setIsPaused(false)}
              aria-label="WishCraft cinematic letter preview"
            />
          )}
          <div className="hero-video-overlay" aria-hidden="true" />
          {videoAvailable && (
            <button className="video-control" type="button" onClick={toggleVideo} aria-label={isPaused ? 'Play hero video' : 'Pause hero video'}>
              {isPaused ? <HiPlay size={18} /> : <HiPause size={18} />}
              <span>{isPaused ? 'Play' : 'Pause'}</span>
            </button>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
