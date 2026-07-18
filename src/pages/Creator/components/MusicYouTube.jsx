import React, { useState } from 'react';
import { motion } from 'framer-motion';

const MusicYouTube = ({ url, setUrl, videoId, setVideoId }) => {
  const [error, setError] = useState('');

  const handleUrlChange = (e) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    
    const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/;
    const match = newUrl.match(regex);
    
    if (match) {
      setVideoId(match[1]);
      setError('');
    } else if (newUrl.length > 0) {
      setVideoId(null);
      setError('Please enter a valid YouTube video URL.');
    } else {
      setVideoId(null);
      setError('');
    }
  };

  return (
    <div className="music-source-panel">
      <div className="form-group">
        <label>YouTube Video URL</label>
        <input 
          type="text" 
          className={`glass-input ${error ? 'error-border' : ''} ${videoId ? 'success-border' : ''}`}
          placeholder="Paste YouTube video link..." 
          value={url}
          onChange={handleUrlChange}
        />
        {error && <span className="error-text">{error}</span>}
      </div>

      {videoId && (
        <motion.div 
          className="embed-preview-container youtube-aspect-ratio"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <iframe 
            width="100%" 
            height="100%" 
            src={`https://www.youtube.com/embed/${videoId}`} 
            title="YouTube video player" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowFullScreen
          ></iframe>
        </motion.div>
      )}
    </div>
  );
};
export default MusicYouTube;
