import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import confetti from 'canvas-confetti';

import Gift from '../../components/Gift/Gift';
import Letter from '../../components/Letter/Letter';
import Gallery from '../../components/Gallery/Gallery';
import Timeline from '../../components/Timeline/Timeline';
import Cake from '../../components/Cake/Cake';
import FullScreenCountdown from '../../components/FullScreenCountdown/FullScreenCountdown';
import ReceiverBirthdayCountdown from '../../components/ReceiverBirthdayCountdown/ReceiverBirthdayCountdown';
import { toDate } from '../../utils/dateUtils';
import Background from '../../components/Background/Background';
import Footer from '../../components/Footer/Footer';

const getSpotifyEmbedSrc = (spotifyId, shouldAutoplay) => {
  const params = new URLSearchParams({
    utm_source: 'generator',
    theme: '0'
  });

  if (shouldAutoplay) params.set('autoplay', '1');

  return `https://open.spotify.com/embed/${spotifyId.type}/${spotifyId.id}?${params.toString()}`;
};

const getYouTubeEmbedSrc = (videoId, shouldAutoplay) => {
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1'
  });

  if (shouldAutoplay) params.set('autoplay', '1');

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
};

import '../../components/Background/Background.css';
import './Receiver.css';

const Receiver = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const mp3AudioRefs = useRef([]);

  const [data, setData] = useState(null);

  const templateConfig = {
    birthday: {
      color: "var(--accent-gold)",
      gradient: "linear-gradient(135deg, #FFD8A8, #F4C2C2)",
      title: "Happy Birthday",
      heading: data ? `A Special Day For ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#FFD8A8",
      confettiColors: ["#FFD8A8", "#F4C2C2", "#ffffff"],
      ending: "Enjoy your special day!"
    },
    love: {
      color: "#ff758c",
      gradient: "linear-gradient(135deg, #ff758c, #ff7eb3)",
      title: "My Love",
      heading: data ? `For You, ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#ff758c",
      confettiColors: ["#ff758c", "#ff7eb3", "#ffffff"],
      ending: "Forever Yours."
    },
    friendship: {
      color: "#8ec5fc",
      gradient: "linear-gradient(135deg, #8ec5fc, #FFD8A8)",
      title: "To My Best Friend",
      heading: data ? `For My Dear Friend, ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#8ec5fc",
      confettiColors: ["#8ec5fc", "#FFD8A8", "#ffffff"],
      ending: "Friends forever."
    },
    apology: {
      color: "#9CA3AF",
      gradient: "linear-gradient(135deg, #4B5563, #9CA3AF)",
      title: "I'm Sorry",
      heading: data ? `Please Forgive Me, ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#9CA3AF",
      confettiColors: ["#4B5563", "#9CA3AF", "#ffffff"],
      ending: "I hope you can forgive me."
    },
    anniversary: {
      color: "#E6B980",
      gradient: "linear-gradient(135deg, #E6B980, #EACDA3)",
      title: "Happy Anniversary",
      heading: data ? `To Our Beautiful Journey, ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#E6B980",
      confettiColors: ["#E6B980", "#EACDA3", "#ffffff"],
      ending: "Here's to many more years."
    },
    graduation: {
      color: "#1E3A8A",
      gradient: "linear-gradient(135deg, #1E3A8A, #FFD8A8)",
      title: "Congratulations",
      heading: data ? `So Proud Of You, ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#4F46E5",
      confettiColors: ["#1E3A8A", "#FFD8A8", "#ffffff"],
      ending: "The future is yours."
    },
    thankyou: {
      color: "#f6d365",
      gradient: "linear-gradient(135deg, #f6d365, #fda085)",
      title: "Thank You",
      heading: data ? `With Gratitude For ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#f6d365",
      confettiColors: ["#f6d365", "#fda085", "#ffffff"],
      ending: "Thank you for everything."
    },
    congratulations: {
      color: "#66a6ff",
      gradient: "linear-gradient(135deg, #89f7fe, #66a6ff)",
      title: "Congratulations",
      heading: data ? `Celebrating You, ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#66a6ff",
      confettiColors: ["#89f7fe", "#66a6ff", "#ffffff"],
      ending: "This moment is yours."
    },
    proposal: {
      color: "#E6B980",
      gradient: "linear-gradient(135deg, #e6b980, #eacda3)",
      title: "A Beautiful Question",
      heading: data ? `For ${data.lovedOneName}` : "",
      emoji: "",
      particleIcon: "",
      particleHex: "#E6B980",
      confettiColors: ["#E6B980", "#EACDA3", "#ffffff"],
      ending: "A beginning to remember."
    }
  };
  const fallbackThemeConfig = {
    color: "var(--accent-gold)",
    gradient: "linear-gradient(135deg, #FFD8A8, #F4C2C2)",
    title: "A Special Message",
    heading: data ? `For ${data.lovedOneName}` : "",
    emoji: "",
    particleIcon: "",
    particleHex: "#FFD8A8",
    confettiColors: ["#FFD8A8", "#F4C2C2", "#ffffff"],
    ending: "A moment to remember."
  };

  const themeConfig = data ? (templateConfig[data.templateType] || fallbackThemeConfig) : templateConfig.birthday;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isGiftOpened, setIsGiftOpened] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const [lockedUntil, setLockedUntil] = useState(null);

  useEffect(() => {
    const fetchLetter = async () => {
      try {
        const docRef = doc(db, "letters", id);
        const snap = await getDoc(docRef);
        if (snap && snap.exists()) {
          const fetchedData = snap.data();
          setData(fetchedData);
          const unlockAt = toDate(fetchedData.unlockAt);
          const lockEnabled = fetchedData.lockEnabled === true;
          const isAccessLocked = !!(lockEnabled && unlockAt && unlockAt.getTime() > Date.now());
          setLockedUntil(isAccessLocked ? unlockAt : null);

          // Ensure the first page/section renders first by resetting scroll
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchLetter();
    } else {      setError(true);
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!isGiftOpened || data?.musicSource !== 'mp3' || !data?.mp3Playlist?.length) return;

    const activeIndex = Number.isInteger(data.mp3ActiveTrackIndex) ? data.mp3ActiveTrackIndex : 0;
    const audio = mp3AudioRefs.current[activeIndex] || mp3AudioRefs.current[0];
    if (!audio) return;

    audio.volume = 0.85;
    audio.play().catch(() => {});
  }, [isGiftOpened, data]);

  useEffect(() => {
    // If the user reaches the bottom, trigger fireworks
    const handleScroll = () => {
      if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 200 && !showFireworks) {
        setShowFireworks(true);
        triggerFireworks();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [showFireworks]);

  const triggerFireworks = () => {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults, particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults, particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);
  };

  if (loading) {
    return (
      <div className="receiver-container">
        <Background themeConfig={themeConfig} />
        <motion.div
          className="loading-particles"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="loading-logo"
          animate={{ scale: [1, 1.05, 1], opacity: [0.72, 1, 0.72] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <span className="loading-brand-symbol" aria-hidden="true"></span>
          <span>WishCraft</span>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Create moments that stay forever.
        </motion.p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="receiver-error-page">
        <div className="receiver-error">
          <div className="error-content">
            <div className="error-brand">WishCraft</div>
            <h2>Letter not found</h2>
            <p>WishCraft could not find this digital letter or it may no longer exist.</p>
            <button className="premium-glow-btn" onClick={() => navigate('/')}>
              <span>Create with WishCraft</span>
              <div className="glow-effect"></div>
            </button>
          </div>
        </div>
        <Footer variant="compact" />
      </div>
    );
  }

  if (lockedUntil) {
    return (
      <div className="receiver-layout">
        <AnimatePresence mode="wait">
          <FullScreenCountdown
            key="fs-countdown"
            targetDate={lockedUntil}
            heading="Opening soon..."
            onComplete={() => setLockedUntil(null)}
          />
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="receiver-layout">
      {/* 1. Gift Opening */}
          <div className={`cinematic-section gift-section-wrapper ${isGiftOpened ? 'minimized' : ''}`}>
             <Gift onOpen={() => setIsGiftOpened(true)} themeConfig={themeConfig} />
          </div>

      {/* Reveal content smoothly once gift is opened */}
      <AnimatePresence>
        {isGiftOpened && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="cinematic-content"
          >
            {/* 2. Welcome Screen */}
            <div className="cinematic-hero">
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                style={{ color: themeConfig.color, textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '15px', fontSize: '1.2rem' }}
              >
                {themeConfig.title} {themeConfig.emoji}
              </motion.h3>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.3 }}
                style={{
                  background: themeConfig.gradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  color: 'transparent'
                }}
              >
                {themeConfig.heading}
              </motion.h1>
            </div>

            {data.templateType === 'birthday' && data.countdownEnabled !== false && (
              <ReceiverBirthdayCountdown
                birthdayDate={data.birthdayDate || data.specialDate}
                birthdayTime={data.birthdayTime || "00:00"}
                themeConfig={themeConfig}
              />
            )}

            {/* 3. Letter Reveal */}
            <Letter
              greeting={data.lovedOneName ? `${data.greeting} ${data.lovedOneName}${data.petName ? ` (${data.petName})` : ''},` : data.greeting}
              message={data.message}
              signoff={data.senderName ? `${data.signoff}\n${data.senderName}` : data.signoff}
              themeConfig={themeConfig}
            />

            {/* 4. Photo Gallery */}
            {data.images && data.images.length > 0 && (
              <Gallery images={data.images} />
            )}

            {/* 5. Timeline */}
            {data.timeline && data.timeline.length > 0 && (
              <Timeline items={data.timeline} />
            )}

            {/* 6. Music Section */}
            {((data.musicSource === 'mp3' && data.mp3Playlist && data.mp3Playlist.length > 0) ||
              (data.musicSource === 'spotify' && data.spotifyId) ||
              (data.musicSource === 'youtube' && data.youtubeId)) && (
              <div className="receiver-music-section">
                <motion.h3
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                  className="music-title"
                >
                  A Special Soundtrack
                </motion.h3>

                {data.musicSource === 'mp3' && (
                  <div className="mp3-playlist-receiver">
                    {data.mp3Playlist.map((track, i) => (
                      <audio
                        key={track.id || i}
                        ref={(node) => { mp3AudioRefs.current[i] = node; }}
                        src={track.url}
                        controls
                        autoPlay={i === (Number.isInteger(data.mp3ActiveTrackIndex) ? data.mp3ActiveTrackIndex : 0)}
                        preload="auto"
                        className="receiver-audio"
                      />
                    ))}
                  </div>
                )}
                {data.musicSource === 'spotify' && (
                  <div className="spotify-embed-wrapper">
                    <iframe
                      src={getSpotifyEmbedSrc(data.spotifyId, isGiftOpened)}
                      width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"
                    ></iframe>
                  </div>
                )}
                {data.musicSource === 'youtube' && (
                  <div className="youtube-embed-wrapper">
                    <iframe
                      width="100%" height="100%" src={getYouTubeEmbedSrc(data.youtubeId, isGiftOpened)}
                      title="YouTube video" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
                    ></iframe>
                  </div>
                )}
              </div>
            )}

            {/* 6. Theme Specific Interaction (Already dynamically updated) */}
            {data.templateType === 'birthday' && <Cake />}
            {data.templateType === 'love' && (
              <motion.div className="theme-special-element glass-panel" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}>
                 <h2 style={{ color: themeConfig.color }}>You are loved</h2>
              </motion.div>
            )}
            {data.templateType === 'anniversary' && (
              <motion.div className="theme-special-element glass-panel" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}>
                 <h2 style={{ color: themeConfig.color }}>Happy Anniversary</h2>
              </motion.div>
            )}
            {data.templateType === 'apology' && (
              <motion.div className="theme-special-element glass-panel" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}>
                 <h2 style={{ color: themeConfig.color }}>I am so sorry</h2>
              </motion.div>
            )}
            {data.templateType === 'graduation' && (
              <motion.div className="theme-special-element glass-panel" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}>
                 <h2 style={{ color: themeConfig.color }}>Congratulations!</h2>
              </motion.div>
            )}
            {data.templateType === 'friendship' && (
              <motion.div className="theme-special-element glass-panel" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}>
                 <h2 style={{ color: themeConfig.color }}>Best Friends Forever</h2>
              </motion.div>
            )}

            {/* 7. Thank You Screen (Fireworks trigger on scroll reach here) */}
            <motion.div
              className="cinematic-ending"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5 }}
            >
               <h2 style={{
                  background: themeConfig.gradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  color: 'transparent'
                }}>
                 {themeConfig.ending}
               </h2>
               <p>Hope you loved this surprise.</p>
               {data.senderName && <span className="ending-sender" style={{ color: themeConfig.color }}>With love, {data.senderName}</span>}
            </motion.div>


            <Footer variant="compact" />
</motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Receiver;