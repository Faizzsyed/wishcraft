import React, { useState } from 'react';
import { motion } from 'framer-motion';

const MusicSpotify = ({ url, setUrl, spotifyId, setSpotifyId }) => {
  const [error, setError] = useState('');

  const handleUrlChange = (e) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    
    const regex = /(?:https:\/\/open\.spotify\.com\/)(track|playlist)\/([a-zA-Z0-9]+)/;
    const match = newUrl.match(regex);
    
    if (match) {
      setSpotifyId({ type: match[1], id: match[2] });
      setError('');
    } else if (newUrl.length > 0) {
      setSpotifyId(null);
      setError('Please enter a valid Spotify track or playlist URL.');
    } else {
      setSpotifyId(null);
      setError('');
    }
  };

  return (
    <div className="music-source-panel">
      <div className="form-group">
        <label>Spotify URL</label>
        <input 
          type="text" 
          className={`glass-input ${error ? 'error-border' : ''} ${spotifyId ? 'success-border' : ''}`}
          placeholder="Paste Spotify track or playlist link..." 
          value={url}
          onChange={handleUrlChange}
        />
        {error && <span className="error-text">{error}</span>}
      </div>

      {spotifyId && (
        <motion.div 
          className="embed-preview-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <iframe 
            src={`https://open.spotify.com/embed/${spotifyId.type}/${spotifyId.id}?utm_source=generator&theme=0`} 
            width="100%" 
            height={spotifyId.type === 'track' ? "152" : "352"} 
            frameBorder="0" 
            allowFullScreen="" 
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
            loading="lazy"
          ></iframe>
        </motion.div>
      )}
    </div>
  );
};
export default MusicSpotify;
