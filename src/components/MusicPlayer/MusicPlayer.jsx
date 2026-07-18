import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiPlay, HiPause, HiFastForward, HiRewind, 
  HiVolumeUp, HiVolumeOff, HiRefresh, HiSwitchHorizontal,
  HiChevronDown, HiMusicNote
} from 'react-icons/hi';
import './MusicPlayer.css';

const PLAYLIST = [
  {
    id: 1,
    title: 'Acoustic Birthday',
    artist: 'Melody Maker',
    src: '/audio/wishcraft-ambient.mp3',
    cover: '/favicon.svg'
  },
  {
    id: 2,
    title: 'Cinematic Memories',
    artist: 'SoundScape',
    src: '/audio/wishcraft-ambient.mp3',
    cover: '/favicon.svg'
  },
  {
    id: 3,
    title: 'Peaceful Journey',
    artist: 'Ambient Dreams',
    src: '/audio/wishcraft-ambient.mp3',
    cover: '/favicon.svg'
  }
];

const MusicPlayer = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  
  const audioRef = useRef(null);
  const wrapperRef = useRef(null);
  const currentTrack = PLAYLIST[currentTrackIndex];
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const footer = document.querySelector('.site-footer:not(.site-footer--compact)');

    if (!wrapper || !footer) return undefined;

    const updateOffset = () => {
      const baseOffset = window.innerWidth <= 480 ? 20 : 30;
      const footerRect = footer.getBoundingClientRect();
      const isFooterVisible = footerRect.top < window.innerHeight && footerRect.bottom > 0;

      if (!isFooterVisible) {
        wrapper.style.removeProperty('--music-player-bottom');
        return;
      }

      const playerHeight = wrapper.offsetHeight || 60;
      const neededOffset = window.innerHeight - footerRect.top + 24;
      const maxOffset = Math.max(baseOffset, window.innerHeight - playerHeight - 24);
      wrapper.style.setProperty('--music-player-bottom', `${Math.min(Math.max(baseOffset, neededOffset), maxOffset)}px`);
    };

    updateOffset();
    window.addEventListener('scroll', updateOffset, { passive: true });
    window.addEventListener('resize', updateOffset);

    return () => {
      window.removeEventListener('scroll', updateOffset);
      window.removeEventListener('resize', updateOffset);
      wrapper.style.removeProperty('--music-player-bottom');
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  }, [currentTrackIndex, isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    let nextIndex;
    if (isShuffling) {
      nextIndex = Math.floor(Math.random() * PLAYLIST.length);
    } else {
      nextIndex = (currentTrackIndex + 1) % PLAYLIST.length;
    }
    setCurrentTrackIndex(nextIndex);
  };

  const handlePrev = () => {
    let prevIndex = (currentTrackIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
    setCurrentTrackIndex(prevIndex);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleProgressChange = (e) => {
    const value = e.target.value;
    if (audioRef.current) {
      const duration = audioRef.current.duration;
      audioRef.current.currentTime = (value / 100) * duration;
      setProgress(value);
    }
  };

  const handleEnded = () => {
    if (isLooping) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      handleNext();
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div ref={wrapperRef} className={`music-player-wrapper ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <audio 
        ref={audioRef} 
        src={currentTrack.src} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Minimized Toggle Button */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.button 
            className="player-toggle-btn glass-panel"
            onClick={() => setIsExpanded(true)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
          >
            <div className={`music-icon-wrapper ${isPlaying ? 'spinning' : ''}`}>
              <HiMusicNote size={24} color="#FFD8A8" />
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expanded Player */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            className="player-card glass-panel"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <button className="close-player-btn" onClick={() => setIsExpanded(false)}>
              <HiChevronDown size={24} />
            </button>

            <div className="player-header">
              <div className={`album-art ${isPlaying ? 'playing' : ''}`}>
                <img src={currentTrack.cover} alt="album art" />
                <div className="center-hole"></div>
              </div>
              <div className="track-info">
                <h4 className="track-title">{currentTrack.title}</h4>
                <p className="track-artist">{currentTrack.artist}</p>
              </div>
            </div>

            <div className="progress-container">
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={progress} 
                onChange={handleProgressChange}
                className="progress-slider"
              />
            </div>

            <div className="controls-main">
              <button 
                className={`control-btn secondary ${isShuffling ? 'active' : ''}`}
                onClick={() => setIsShuffling(!isShuffling)}
              >
                <HiSwitchHorizontal size={20} />
              </button>
              
              <button className="control-btn" onClick={handlePrev}>
                <HiRewind size={24} />
              </button>
              
              <button className="control-btn play-btn" onClick={togglePlay}>
                {isPlaying ? <HiPause size={28} /> : <HiPlay size={28} className="play-icon-fix" />}
              </button>
              
              <button className="control-btn" onClick={handleNext}>
                <HiFastForward size={24} />
              </button>
              
              <button 
                className={`control-btn secondary ${isLooping ? 'active' : ''}`}
                onClick={() => setIsLooping(!isLooping)}
              >
                <HiRefresh size={20} />
              </button>
            </div>

            <div className="volume-container">
              <button className="control-btn secondary" onClick={toggleMute}>
                {isMuted || volume === 0 ? <HiVolumeOff size={20} /> : <HiVolumeUp size={20} />}
              </button>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={isMuted ? 0 : volume} 
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="volume-slider"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MusicPlayer;
