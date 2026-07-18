import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AmbientAudioContext } from '../../context/AmbientAudioContext';
import AmbientAudioToggle from './AmbientAudioToggle';

const AMBIENT_AUDIO_SRC = '/audio/wishcraft-ambient.mp3';
const AMBIENT_PREF_KEY = 'wishcraftAmbientSound';
const TARGET_VOLUME = 0.18;
const FADE_DURATION = 520;

const getSavedPreference = () => {
  try {
    const savedValue = window.localStorage.getItem(AMBIENT_PREF_KEY);
    return savedValue === 'off' ? 'off' : 'on';
  } catch {
    return 'on';
  }
};

const savePreference = (value) => {
  try {
    window.localStorage.setItem(AMBIENT_PREF_KEY, value);
  } catch {
    // localStorage can be unavailable in privacy-focused browser modes.
  }
};

const isAmbientDisabledRoute = (pathname) => (
  pathname.startsWith('/view/') ||
  pathname === '/admin' ||
  pathname.startsWith('/admin/')
);

const warnInDevelopment = (message, detail) => {
  if (import.meta.env.DEV) {
    console.warn(message, detail ?? '');
  }
};

const AmbientAudioProvider = ({ children, isSplashActive = false }) => {
  const location = useLocation();
  const audioRef = useRef(null);
  const fadeFrameRef = useRef(null);
  const autoplayAttemptKeyRef = useRef('');
  const routeWasDisabledRef = useRef(false);
  const [preference, setPreference] = useState(getSavedPreference);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const isRouteDisabled = useMemo(
    () => isAmbientDisabledRoute(location.pathname),
    [location.pathname]
  );
  const isVisible = !isSplashActive && !isRouteDisabled;
  const isPreferredOn = preference !== 'off';

  const cancelFade = useCallback(() => {
    if (fadeFrameRef.current) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const fadeTo = useCallback((targetVolume, { pauseAtEnd = false, immediate = false } = {}) => {
    const audio = audioRef.current;
    if (!audio) return;

    cancelFade();

    const shouldSkipFade = immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (shouldSkipFade) {
      audio.volume = targetVolume;
      if (pauseAtEnd) audio.pause();
      setIsPlaying(!audio.paused);
      return;
    }

    const startVolume = audio.volume;
    const startedAt = window.performance.now();

    const tick = (timestamp) => {
      const progress = Math.min((timestamp - startedAt) / FADE_DURATION, 1);
      audio.volume = startVolume + ((targetVolume - startVolume) * progress);

      if (progress < 1) {
        fadeFrameRef.current = window.requestAnimationFrame(tick);
        return;
      }

      fadeFrameRef.current = null;
      audio.volume = targetVolume;

      if (pauseAtEnd) {
        audio.pause();
        setIsPlaying(false);
        return;
      }

      setIsPlaying(!audio.paused);
    };

    fadeFrameRef.current = window.requestAnimationFrame(tick);
  }, [cancelFade]);

  const pauseAmbient = useCallback(({ immediate = false } = {}) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      setIsPlaying(false);
      return;
    }

    fadeTo(0, { pauseAtEnd: true, immediate });
  }, [fadeTo]);

  const playAmbient = useCallback(async ({ userInitiated = false, ignorePreference = false } = {}) => {
    const audio = audioRef.current;

    if (!audio || isUnavailable || isSplashActive || isRouteDisabled || (!ignorePreference && preference === 'off')) {
      return false;
    }

    try {
      audio.loop = true;
      audio.preload = 'metadata';

      if (!audio.paused) {
        setAutoplayBlocked(false);
        setIsPlaying(true);
        fadeTo(TARGET_VOLUME);
        return true;
      }

      audio.volume = 0;
      await audio.play();
      setAutoplayBlocked(false);
      setIsPlaying(true);
      fadeTo(TARGET_VOLUME);
      return true;
    } catch (error) {
      setIsPlaying(false);
      setAutoplayBlocked(!userInitiated);
      warnInDevelopment('[WishCraft] Ambient audio playback was blocked or failed.', error);
      return false;
    }
  }, [fadeTo, isRouteDisabled, isSplashActive, isUnavailable, preference]);

  const toggleAmbient = useCallback(async () => {
    if (isUnavailable) return;

    if (preference === 'off' || !isPlaying) {
      setPreference('on');
      savePreference('on');
      setAutoplayBlocked(false);
      await playAmbient({ userInitiated: true, ignorePreference: true });
      return;
    }

    setPreference('off');
    savePreference('off');
    setAutoplayBlocked(false);
    pauseAmbient();
  }, [isPlaying, isUnavailable, pauseAmbient, playAmbient, preference]);

  useEffect(() => {
    const audio = new Audio(AMBIENT_AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0;
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setIsUnavailable(true);
      setIsPlaying(false);
      setAutoplayBlocked(false);
      warnInDevelopment(`[WishCraft] Ambient audio file is missing or could not be decoded: ${AMBIENT_AUDIO_SRC}`);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      cancelFade();
      audio.pause();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [cancelFade]);

  useEffect(() => {
    if (isSplashActive) return;

    if (isRouteDisabled) {
      routeWasDisabledRef.current = true;
      pauseAmbient({ immediate: true });
      return;
    }

    if (!isPreferredOn || isUnavailable) {
      pauseAmbient();
      return;
    }

    const shouldResumeAfterDisabledRoute = routeWasDisabledRef.current;

    if (autoplayBlocked && !shouldResumeAfterDisabledRoute) {
      return;
    }

    const attemptKey = shouldResumeAfterDisabledRoute
      ? `resume:${location.pathname}`
      : `initial:${location.key || location.pathname}`;

    routeWasDisabledRef.current = false;

    if (autoplayAttemptKeyRef.current === attemptKey && !audioRef.current?.paused) {
      return;
    }

    autoplayAttemptKeyRef.current = attemptKey;
    playAmbient();
  }, [
    isPreferredOn,
    isRouteDisabled,
    isSplashActive,
    isUnavailable,
    autoplayBlocked,
    location.key,
    location.pathname,
    pauseAmbient,
    playAmbient,
  ]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseAmbient({ immediate: true });
        return;
      }

      if (!isSplashActive && !isRouteDisabled && isPreferredOn && !isUnavailable) {
        playAmbient();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isPreferredOn, isRouteDisabled, isSplashActive, isUnavailable, pauseAmbient, playAmbient]);

  const value = useMemo(() => ({
    autoplayBlocked,
    isPlaying,
    isPreferredOn,
    isRouteDisabled,
    isUnavailable,
    isVisible,
    toggleAmbient,
  }), [
    autoplayBlocked,
    isPlaying,
    isPreferredOn,
    isRouteDisabled,
    isUnavailable,
    isVisible,
    toggleAmbient,
  ]);

  return (
    <AmbientAudioContext.Provider value={value}>
      {children}
      <AmbientAudioToggle />
    </AmbientAudioContext.Provider>
  );
};

export default AmbientAudioProvider;
