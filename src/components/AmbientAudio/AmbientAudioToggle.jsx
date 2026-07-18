import React, { useEffect, useRef } from 'react';
import { HiMusicNote, HiVolumeOff } from 'react-icons/hi';
import { useAmbientAudio } from '../../context/AmbientAudioContext';
import './AmbientAudio.css';

const AmbientAudioToggle = () => {
  const wrapperRef = useRef(null);
  const {
    autoplayBlocked,
    isPlaying,
    isPreferredOn,
    isUnavailable,
    isVisible,
    toggleAmbient,
  } = useAmbientAudio();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !isVisible) return undefined;

    let frameId = null;

    const updateFooterOffset = () => {
      if (frameId) window.cancelAnimationFrame(frameId);

      frameId = window.requestAnimationFrame(() => {
        const footer = Array.from(document.querySelectorAll('.site-footer'))
          .find((element) => element.getBoundingClientRect().height > 0);

        if (!footer) {
          wrapper.style.removeProperty('--ambient-toggle-bottom');
          return;
        }

        const footerRect = footer.getBoundingClientRect();
        const baseOffset = window.innerWidth <= 520 ? 18 : 24;

        if (footerRect.top >= window.innerHeight || footerRect.bottom <= 0) {
          wrapper.style.removeProperty('--ambient-toggle-bottom');
          return;
        }

        const neededOffset = window.innerHeight - footerRect.top + baseOffset;
        const maxOffset = Math.max(baseOffset, Math.round(window.innerHeight * 0.44));
        wrapper.style.setProperty(
          '--ambient-toggle-bottom',
          `${Math.min(Math.max(baseOffset, neededOffset), maxOffset)}px`
        );
      });
    };

    updateFooterOffset();
    window.addEventListener('scroll', updateFooterOffset, { passive: true });
    window.addEventListener('resize', updateFooterOffset);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', updateFooterOffset);
      window.removeEventListener('resize', updateFooterOffset);
      wrapper.style.removeProperty('--ambient-toggle-bottom');
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const shouldPulse = autoplayBlocked && isPreferredOn && !isPlaying && !isUnavailable;
  const label = isPlaying ? 'Pause ambient music' : 'Play ambient music';
  const tooltip = isUnavailable ? 'Ambient music unavailable' : label;

  return (
    <div
      ref={wrapperRef}
      className={`ambient-audio ${isPlaying ? 'ambient-audio--playing' : ''} ${shouldPulse ? 'ambient-audio--needs-tap' : ''}`}
    >
      <button
        type="button"
        className="ambient-audio__button"
        onClick={toggleAmbient}
        aria-label={isUnavailable ? 'Ambient music unavailable' : label}
        aria-pressed={isPlaying}
        disabled={isUnavailable}
      >
        <span className="ambient-audio__icon" aria-hidden="true">
          {isPlaying ? <HiMusicNote /> : <HiVolumeOff />}
        </span>
        <span className="ambient-audio__waves" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>
      <span className="ambient-audio__tooltip" role="tooltip">
        {tooltip}
      </span>
    </div>
  );
};

export default AmbientAudioToggle;
