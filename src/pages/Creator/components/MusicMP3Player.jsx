import React, { useState, useRef, useEffect } from 'react';
import { 
  HiUpload, HiPlay, HiPause, HiVolumeUp, HiVolumeOff,
  HiFastForward, HiRewind, HiRefresh, HiSwitchHorizontal
} from 'react-icons/hi';

const MusicMP3Player = ({ playlist, setPlaylist, activeTrackIndex, setActiveTrackIndex }) => {
  const [isDragging, setIsDragging] = useState(false);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isLooping, setIsLooping] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  const activeTrack = playlist[activeTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.loop = isLooping;
    }
  }, [volume, isLooping]);

  useEffect(() => {
    if (activeTrack && isPlaying && audioRef.current) {
        audioRef.current.play().catch(() => {});
    }
  }, [activeTrack, activeTrackIndex, isPlaying]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(Array.from(e.dataTransfer.files));
  };

  const processFiles = (files) => {
    const audioFiles = files.filter(file => file.type.startsWith('audio/'));
    const newTracks = audioFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      url: URL.createObjectURL(file),
      file
    }));

    if (newTracks.length > 0) {
      setPlaylist(prev => {
        const updated = [...prev, ...newTracks];
        if (prev.length === 0) setActiveTrackIndex(0);
        return updated;
      });
    }
  };

  const togglePlay = () => {
    if (!activeTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (playlist.length <= 1) {
        if(audioRef.current) audioRef.current.currentTime = 0;
        return;
    }
    let nextIndex = activeTrackIndex + 1;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else if (nextIndex >= playlist.length) {
      nextIndex = 0;
    }
    setActiveTrackIndex(nextIndex);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (playlist.length <= 1) {
        if(audioRef.current) audioRef.current.currentTime = 0;
        return;
    }
    let prevIndex = activeTrackIndex - 1;
    if (prevIndex < 0) prevIndex = playlist.length - 1;
    setActiveTrackIndex(prevIndex);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    if (!isLooping) {
      handleNext();
    }
  };

  const handleTimeUpdate = () => setCurrentTime(audioRef.current.currentTime);
  const handleLoadedMetadata = () => setDuration(audioRef.current.duration);

  const handleSeek = (e) => {
    const time = Number(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="music-source-panel mp3-panel">
      {playlist.length === 0 ? (
        <div 
          className={`dropzone glass-panel ${isDragging ? 'drag-active' : ''}`}
          onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <HiUpload size={40} className="drop-icon" />
          <h3>Upload MP3s</h3>
          <p>Drag & Drop or Click to browse</p>
          <input type="file" multiple accept="audio/*" ref={fileInputRef} onChange={(e) => processFiles(Array.from(e.target.files))} hidden />
        </div>
      ) : (
        <div className="premium-mp3-player glass-panel">
          {activeTrack && (
            <audio 
              ref={audioRef}
              src={activeTrack.url}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={handleEnded}
            />
          )}
          
          <div className="player-header">
            <div className="album-art-placeholder">
              <div className={`record-disc ${isPlaying ? 'spinning' : ''}`} />
            </div>
            <div className="track-info">
              <div className="track-marquee">
                <span>{activeTrack?.name || 'No Track Selected'}</span>
              </div>
              <p className="track-count">{activeTrackIndex + 1} of {playlist.length} Tracks</p>
            </div>
          </div>

          <div className="progress-container">
            <span className="time">{formatTime(currentTime)}</span>
            <input 
              type="range" 
              className="seek-bar" 
              min="0" 
              max={duration || 100} 
              value={currentTime} 
              onChange={handleSeek}
            />
            <span className="time">{formatTime(duration)}</span>
          </div>

          <div className="player-controls">
            <button className={`control-icon ${isShuffle ? 'active-gold' : ''}`} onClick={() => setIsShuffle(!isShuffle)}>
              <HiSwitchHorizontal size={20} />
            </button>
            <button className="control-icon" onClick={handlePrev}>
              <HiRewind size={24} />
            </button>
            <button className="play-pause-btn" onClick={togglePlay}>
              {isPlaying ? <HiPause size={28} /> : <HiPlay size={28} className="pl-1" />}
            </button>
            <button className="control-icon" onClick={handleNext}>
              <HiFastForward size={24} />
            </button>
            <button className={`control-icon ${isLooping ? 'active-gold' : ''}`} onClick={() => setIsLooping(!isLooping)}>
              <HiRefresh size={20} />
            </button>
          </div>

          <div className="volume-container">
            {volume === 0 ? <HiVolumeOff size={20} className="vol-icon" /> : <HiVolumeUp size={20} className="vol-icon" />}
            <input 
              type="range" 
              className="volume-slider" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume} 
              onChange={(e) => setVolume(Number(e.target.value))}
            />
          </div>

          <button className="add-more-btn" onClick={() => fileInputRef.current?.click()}>
            <HiUpload size={16} /> Add More Tracks
          </button>
          <input type="file" multiple accept="audio/*" ref={fileInputRef} onChange={(e) => processFiles(Array.from(e.target.files))} hidden />

        </div>
      )}
    </div>
  );
};
export default MusicMP3Player;
