import { createContext, useContext } from 'react';

export const AmbientAudioContext = createContext(null);

export const useAmbientAudio = () => {
  const context = useContext(AmbientAudioContext);

  if (!context) {
    throw new Error('useAmbientAudio must be used inside AmbientAudioProvider');
  }

  return context;
};
