import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiArrowLeft, HiDeviceMobile, HiArrowRight,
  HiCake, HiHeart, HiSparkles, HiAcademicCap,
  HiUserGroup, HiStar, HiHand, HiPhotograph, HiTrash, HiCheckCircle,
  HiMusicNote
} from 'react-icons/hi';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { FaWhatsapp, FaEnvelope, FaDownload, FaCheckCircle, FaTelegramPlane, FaFacebookF, FaShareAlt } from 'react-icons/fa';
import confetti from 'canvas-confetti';
import axios from 'axios';
import imageCompression from 'browser-image-compression';

import '../../components/Letter/Letter.css';
import './Creator.css';

import MusicMP3Player from './components/MusicMP3Player';
import MusicSpotify from './components/MusicSpotify';
import MusicYouTube from './components/MusicYouTube';
import Background from '../../components/Background/Background';
import Footer from '../../components/Footer/Footer';
import { useLetterDraft } from '../../hooks/useLetterDraft';

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const CLOUDINARY_CONFIG_ERROR = !CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET
  ? 'Cloudinary is not configured. Please set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.'
  : '';
const MAX_IMAGES = 5;
const INLINE_IMAGE_MAX_LENGTH = 180000;

const getGeneratedLetterUrl = (id) => `${window.location.origin}/view/${id}`;
const getShareMessage = (id) => `I created something special for you!\n\nOpen your WishCraft letter here:\n${getGeneratedLetterUrl(id)}`;

const THEMES = [
  { id: 'birthday', label: 'Birthday', icon: HiCake, gradient: 'linear-gradient(135deg, #FFD8A8, #F4C2C2)' },
  { id: 'love', label: 'Love', icon: HiHeart, gradient: 'linear-gradient(135deg, #ff758c, #ff7eb3)' },
  { id: 'anniversary', label: 'Anniversary', icon: HiSparkles, gradient: 'linear-gradient(135deg, #a18cd1, #fbc2eb)' },
  { id: 'apology', label: 'Apology', icon: HiHand, gradient: 'linear-gradient(135deg, #84fab0, #8fd3f4)' },
  { id: 'graduation', label: 'Graduation', icon: HiAcademicCap, gradient: 'linear-gradient(135deg, #e0c3fc, #8ec5fc)' },
  { id: 'friendship', label: 'Friendship', icon: HiUserGroup, gradient: 'linear-gradient(135deg, #fccb90, #d57eeb)' },
  { id: 'proposal', label: 'Proposal', icon: HiStar, gradient: 'linear-gradient(135deg, #e6b980, #eacda3)' },
  { id: 'thankyou', label: 'Thank You', icon: HiCheckCircle, gradient: 'linear-gradient(135deg, #f6d365, #fda085)' },
  { id: 'congratulations', label: 'Congratulations', icon: HiSparkles, gradient: 'linear-gradient(135deg, #89f7fe, #66a6ff)' },
];

const FloatingInput = ({ label, name, type = 'text', value, onChange, required, maxLength }) => (
  <div className="floating-group">
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      maxLength={maxLength}
      className="floating-input"
      placeholder=" "
    />
    <label className="floating-label">
      {label} {required && <span className="required-asterisk">*</span>}
    </label>
    <div className="focus-border"></div>
    {maxLength && <div className="char-counter">{value.length} / {maxLength}</div>}
  </div>
);

const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error || new Error('Unable to read image.'));
  reader.readAsDataURL(file);
});

const compressImage = async (file, options) => {
  try {
    return await imageCompression(file, options);
  } catch {
    return file;
  }
};

const createInlineImage = async (file) => {
  let compressed = file;
  const attempts = [
    { maxSizeMB: 0.1, maxWidthOrHeight: 900, useWebWorker: true, fileType: 'image/jpeg', initialQuality: 0.72 },
    { maxSizeMB: 0.07, maxWidthOrHeight: 760, useWebWorker: true, fileType: 'image/jpeg', initialQuality: 0.58 },
    { maxSizeMB: 0.045, maxWidthOrHeight: 620, useWebWorker: true, fileType: 'image/jpeg', initialQuality: 0.48 }
  ];

  for (const options of attempts) {
    compressed = await compressImage(compressed, options);
    const dataUrl = await readFileAsDataUrl(compressed);
    if (dataUrl.length <= INLINE_IMAGE_MAX_LENGTH) return dataUrl;
  }

  throw new Error('Image is too large to save. Please try a smaller image.');
};

const getCloudinaryErrorMessage = (error) => {
  const serverMessage = error?.response?.data?.error?.message;
  if (serverMessage) return serverMessage;
  if (error?.message) return error.message;
  return 'Cloud upload failed.';
};

const templateDefaults = {
  birthday: {
    greeting: 'My Dearest,',
    message: 'As I sit here thinking about you on your special day, I find myself overwhelmed with gratitude. From the moment you walked into my life, everything changed.\n\nToday is not just about celebrating your birth, but celebrating the beautiful person you are inside and out.',
    signoff: 'Forever Yours,'
  },
  love: {
    greeting: 'My Darling,',
    message: 'Every moment with you feels like a beautiful dream. You are my anchor, my joy, and my greatest adventure.\n\nI love you more than words can ever express.',
    signoff: 'With all my love,'
  },
  friendship: {
    greeting: 'To My Best Friend,',
    message: 'I just wanted to take a moment to tell you how incredibly grateful I am for our friendship. We have shared so many laughs, supported each other through tough times, and created unforgettable memories.\n\nYou are an amazing person and I am so lucky to have you in my life.',
    signoff: 'Always here for you,'
  },
  apology: {
    greeting: 'Dear,',
    message: 'I am writing this because I want to sincerely apologize. I never meant to hurt you, and I deeply regret my actions.\n\nOur relationship means everything to me, and I hope you can find it in your heart to forgive me.',
    signoff: 'Truly sorry,'
  },
  anniversary: {
    greeting: 'Happy Anniversary,',
    message: 'Looking back at all the time we have spent together, my heart is so full. You are the best thing that ever happened to me.\n\nHere is to all the beautiful moments we have shared, and to the many more waiting for us in the future.',
    signoff: 'Yours forever,'
  },
  graduation: {
    greeting: 'Congratulations,',
    message: 'I am so incredibly proud of you! All your hard work, late nights, and dedication have finally paid off.\n\nThis is just the beginning of your amazing journey. The world is yours to conquer.',
    signoff: 'So proud of you,'
  },
  thankyou: {
    greeting: 'With gratitude,',
    message: 'I wanted to take a moment to say thank you in a way that feels thoughtful and lasting. Your kindness, support and presence have meant more than words can fully explain.',
    signoff: 'Thank you always,'
  },
  congratulations: {
    greeting: 'Congratulations,',
    message: 'This moment deserves to be celebrated. Your effort, courage and dedication have led to something truly special, and I hope you feel proud of everything you have achieved.',
    signoff: 'Cheering for you,'
  }
};

const Creator = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedTemplate = searchParams.get('template');
  const requestedDesign = searchParams.get('design');
  const initialTheme = THEMES.some((theme) => theme.id === requestedTemplate) ? requestedTemplate : 'birthday';
  const initialDefaults = templateDefaults[initialTheme] || templateDefaults.birthday;
  const initialDesignStyle = ['classic', 'cinematic', 'minimal'].includes(requestedDesign) ? requestedDesign : 'classic';
  const { saveDraft, isSaving, saveError, draftId } = useLetterDraft();

  const [step, setStep] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [formData, setFormData] = useState({
    lovedOneName: '',
    petName: '',
    specialDate: '',
    senderName: '',
    theme: initialTheme,
    designStyle: initialDesignStyle,
    images: [],

    musicSource: 'mp3',
    mp3Playlist: [],
    mp3ActiveTrackIndex: 0,
    spotifyUrl: '',
    spotifyId: null,
    youtubeUrl: '',
    youtubeId: null,

    greeting: initialDefaults.greeting,
    message: initialDefaults.message,
    signoff: initialDefaults.signoff
  });

  const imgInputRef = useRef(null);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      // If the theme is changed, dynamically update the default texts IF the user hasn't customized them
      if (name === 'theme') {
        const oldThemeDefault = templateDefaults[prev.theme] || templateDefaults.birthday;
        const newThemeDefault = templateDefaults[value] || templateDefaults.birthday;

        // Only override if the current text matches the old default text exactly (meaning they didn't manually edit it)
        if (prev.greeting === oldThemeDefault.greeting) newData.greeting = newThemeDefault.greeting;
        if (prev.message === oldThemeDefault.message) newData.message = newThemeDefault.message;
        if (prev.signoff === oldThemeDefault.signoff) newData.signoff = newThemeDefault.signoff;
      }

      return newData;
    });
  };

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#FFD8A8', '#F4C2C2', '#ffffff', '#ffd700']
    });
  };

  const handleSaveAndGenerate = async () => {
    if (!formData.lovedOneName.trim()) {
      alert("Please provide the Loved One Name in Step 1.");
      setStep(1);
      return;
    }
    if (formData.images.some(img => img.uploadStatus === 'uploading')) {
      alert("Please wait, images are still getting ready.");
      setStep(3);
      return;
    }
    if (formData.images.some(img => img.uploadStatus === 'failed')) {
      alert("Please remove failed images or upload them again.");
      setStep(3);
      return;
    }

    const newDraftId = await saveDraft(formData);
    if (newDraftId) {
      const generatedLink = getGeneratedLetterUrl(newDraftId);
      navigator.clipboard.writeText(generatedLink);
      triggerConfetti();
      setShowSuccessModal(true);
    }
  };

  const copyToClipboard = () => {
    const link = getGeneratedLetterUrl(draftId);
    navigator.clipboard.writeText(link);
    alert("Link copied to clipboard!");
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-canvas');
    if (canvas) {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wishcraft-letter-qr.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleNativeShare = async () => {
    const link = getGeneratedLetterUrl(draftId);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Letter Created Successfully!',
          text: 'I created something special for you. Open it here:',
          url: link,
        });
      } catch {
        // Native share was canceled or unavailable after opening.
      }
    }
  };

  // --- Image Upload Logic ---
  const handleImgDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processImages(Array.from(e.dataTransfer.files));
  };

  const processImages = async (files) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    const remainingSlots = MAX_IMAGES - formData.images.length;
    const filesToAdd = imageFiles.slice(0, remainingSlots);
    if (filesToAdd.length === 0) return;
    setUploadError('');

    // 1. Instantly create local preview
    const newImages = filesToAdd.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file),
      imageUrl: null,
      uploadStatus: 'uploading',
      file
    }));

    setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));

    // 2. Upload in background
    setIsUploadingImage(true);
    try {
      const uploadPromises = newImages.map(async (imgObj) => {
        const uploadFile = await compressImage(imgObj.file, {
          maxSizeMB: 0.8,
          maxWidthOrHeight: 1800,
          useWebWorker: true
        });

        try {
          if (CLOUDINARY_CONFIG_ERROR) {
            throw new Error(CLOUDINARY_CONFIG_ERROR);
          }

          const uploadFormData = new FormData();
          uploadFormData.append('file', uploadFile);
          uploadFormData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET.trim());

          const response = await axios.post(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME.trim()}/image/upload`,
            uploadFormData
          );

          return {
            id: imgObj.id,
            imageUrl: response.data.secure_url,
            uploadStatus: 'uploaded'
          };
        } catch (error) {
          console.warn("Cloudinary upload failed, using inline fallback:", getCloudinaryErrorMessage(error));
          const inlineImageUrl = await createInlineImage(uploadFile);

          return {
            id: imgObj.id,
            imageUrl: inlineImageUrl,
            uploadStatus: 'ready-inline'
          };
        }
      });

      const uploadedImages = await Promise.all(uploadPromises);

      setFormData(prev => {
        const updatedImages = prev.images.map(img => {
          const uploaded = uploadedImages.find(u => u.id === img.id);
          if (uploaded) {
            return { ...img, imageUrl: uploaded.imageUrl, uploadStatus: uploaded.uploadStatus };
          }
          return img;
        });
        return { ...prev, images: updatedImages };
      });

      if (uploadedImages.some(img => img.uploadStatus === 'ready-inline')) {
        setUploadError('Cloud image upload was not available, so images were saved in compact quality for this letter.');
      }
    } catch (error) {
      console.error("Image upload error:", error);
      setUploadError(error.message || 'Image upload failed. Please try smaller JPG or PNG files.');
      setFormData(prev => ({
        ...prev,
        images: prev.images.map(img => (
          newImages.some(newImg => newImg.id === img.id)
            ? { ...img, uploadStatus: 'failed' }
            : img
        ))
      }));
    } finally {
      setIsUploadingImage(false);
    }
  };

  const removeImage = (idToRemove) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter(img => img.id !== idToRemove) }));
  };

  const handleDragStart = (e, position) => { dragItem.current = position; };
  const handleDragEnter = (e, position) => { dragOverItem.current = position; };
  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null) {
      const copyListItems = [...formData.images];
      const dragItemContent = copyListItems[dragItem.current];
      copyListItems.splice(dragItem.current, 1);
      copyListItems.splice(dragOverItem.current, 0, dragItemContent);
      setFormData(prev => ({ ...prev, images: copyListItems }));
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  // Derived preview data
  const previewGreeting = formData.lovedOneName ? `${formData.greeting} ${formData.lovedOneName}${formData.petName ? ` (${formData.petName})` : ''},` : formData.greeting;
  const previewSignoff = formData.senderName ? `${formData.signoff}\n${formData.senderName}` : `${formData.signoff}\n[Your Name]`;
  const selectedThemeObj = THEMES.find(t => t.id === formData.theme);

  const dateFieldLabel = formData.theme === 'birthday' ? 'Birthday Date' : 'Special Date';
  const hasPendingImageUploads = formData.images.some(img => img.uploadStatus === 'uploading');
  const hasFailedImageUploads = formData.images.some(img => img.uploadStatus === 'failed');

  const renderPreviewMusicIndicator = () => {
    if (formData.musicSource === 'mp3' && formData.mp3Playlist.length > 0) {
      const track = formData.mp3Playlist[formData.mp3ActiveTrackIndex];
      return (
        <motion.div className="preview-music-indicator" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={`mp3-${track?.id}`}>
          <div className="preview-vinyl spinning"><HiMusicNote size={12} /></div>
          <div className="preview-music-marquee"><span>{track?.name}</span></div>
        </motion.div>
      );
    }
    if (formData.musicSource === 'spotify' && formData.spotifyId) {
      return (
        <motion.div className="preview-spotify-widget" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key="spotify">
          <iframe
            src={`https://open.spotify.com/embed/${formData.spotifyId.type}/${formData.spotifyId.id}?utm_source=generator&theme=0`}
            width="100%" height="80" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"
          ></iframe>
        </motion.div>
      );
    }
    if (formData.musicSource === 'youtube' && formData.youtubeId) {
      return (
        <motion.div className="preview-music-indicator youtube-indicator" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key="youtube">
          <img src={`https://img.youtube.com/vi/${formData.youtubeId}/default.jpg`} alt="yt-thumb" className="yt-mini-thumb" />
          <div className="preview-music-marquee"><span>YouTube Video Attached</span></div>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <div className="creator-shell">
      <div className="creator-page">
      <Background />
      <div className="creator-form-section">
        <button className="back-btn" onClick={() => step === 1 ? navigate('/') : handleBack()}>
          <HiArrowLeft size={20} /> {step === 1 ? 'Back to Home' : 'Back'}
        </button>

        <div className="form-container">
          <div className="form-header">
            <motion.div className="step-indicator" initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={step}>
              Step {step} of 5
            </motion.div>

            <AnimatePresence mode="wait">

              {/* Step 1: Who is this for? */}
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                  <h2>Who is this for?</h2>
                  <p>Let's start with the special person you are celebrating.</p>
                  <form className="creator-form" onSubmit={e => e.preventDefault()}>
                    <FloatingInput label="Loved One Name" name="lovedOneName" value={formData.lovedOneName} onChange={handleChange} required maxLength={30} />
                    <FloatingInput label="Pet Name / Nickname (Optional)" name="petName" value={formData.petName} onChange={handleChange} maxLength={20} />
                    <FloatingInput label={dateFieldLabel} name="specialDate" type="date" value={formData.specialDate} onChange={handleChange} />
                    <FloatingInput label="Your Name (Optional)" name="senderName" value={formData.senderName} onChange={handleChange} maxLength={30} />
                  </form>
                </motion.div>
              )}

              {/* Step 2: Choose Theme */}
              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                  <h2>Choose Theme</h2>
                  <p>Select the vibe that perfectly matches your message.</p>
                  <div className="theme-grid">
                    {THEMES.map((theme) => {
                      const Icon = theme.icon;
                      const isSelected = formData.theme === theme.id;
                      return (
                        <motion.div
                          key={theme.id}
                          className={`theme-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => setFormData(prev => ({ ...prev, theme: theme.id }))}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          style={{ '--theme-gradient': theme.gradient }}
                        >
                          <div className="theme-card-inner">
                            <Icon className="theme-icon" size={32} />
                            <span className="theme-label">{theme.label}</span>
                          </div>
                          {isSelected && (
                            <motion.div className="theme-selected-border" layoutId="selectedThemeBorder" transition={{ type: "spring", stiffness: 300, damping: 25 }} />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Upload Memories */}
              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                  <h2>Upload Memories</h2>
                  <p>Add up to 5 images. Drag to reorder them.</p>
                  <div
                    className={`dropzone glass-panel ${isDragging ? 'drag-active' : ''}`}
                    onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleImgDrop}
                    onClick={() => imgInputRef.current?.click()}
                  >
                    <HiPhotograph size={40} className="drop-icon" />
                    <h3>Click or Drag & Drop Images</h3>
                    <p>Supports JPG, PNG (Max 5 images)</p>
                    <input type="file" multiple accept="image/*" ref={imgInputRef} onChange={(e) => { processImages(Array.from(e.target.files)); e.target.value = ''; }} hidden />
                  </div>
                  {isUploadingImage && <div className="uploading-indicator">Preparing images...</div>}
                  {uploadError && <div className="upload-error-text">{uploadError}</div>}
                  <div className="thumbnails-counter">{formData.images.length} / {MAX_IMAGES} Images Selected</div>
                  <div className="thumbnails-grid">
                    <AnimatePresence>
                      {formData.images.map((img, index) => (
                        <motion.div
                          key={img.id} className="thumbnail-card" draggable
                          onDragStart={(e) => handleDragStart(e, index)}
                          onDragEnter={(e) => handleDragEnter(e, index)}
                          onDragEnd={handleDragEnd} onDragOver={(e) => e.preventDefault()}
                          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} layout
                        >
                          <img src={img.url} alt={`upload-${index}`} />
                          {img.uploadStatus && (
                            <span className={`thumbnail-status ${img.uploadStatus}`}>
                              {img.uploadStatus === 'uploading' ? 'Saving' : img.uploadStatus === 'failed' ? 'Failed' : 'Ready'}
                            </span>
                          )}
                          <button className="delete-thumb-btn" onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}>
                            <HiTrash size={16} />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Soundtrack */}
              {step === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                  <h2>Soundtrack</h2>
                  <p>Set the mood. Choose your preferred music source.</p>

                  <div className="music-source-tabs">
                    {['mp3', 'spotify', 'youtube'].map((source) => (
                      <button
                        key={source}
                        className={`source-tab ${formData.musicSource === source ? 'active' : ''}`}
                        onClick={() => setFormData(prev => ({ ...prev, musicSource: source }))}
                      >
                        {source.toUpperCase()}
                        {formData.musicSource === source && (
                          <motion.div className="active-tab-indicator" layoutId="activeMusicTab" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="music-source-content">
                    <AnimatePresence mode="wait">
                      {formData.musicSource === 'mp3' && (
                        <motion.div key="mp3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                          <MusicMP3Player
                            playlist={formData.mp3Playlist}
                            setPlaylist={(updater) => setFormData(prev => ({ ...prev, mp3Playlist: typeof updater === 'function' ? updater(prev.mp3Playlist) : updater }))}
                            activeTrackIndex={formData.mp3ActiveTrackIndex}
                            setActiveTrackIndex={(index) => setFormData(prev => ({ ...prev, mp3ActiveTrackIndex: index }))}
                          />
                        </motion.div>
                      )}

                      {formData.musicSource === 'spotify' && (
                        <motion.div key="spotify" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                          <MusicSpotify
                            url={formData.spotifyUrl}
                            setUrl={(url) => setFormData(prev => ({ ...prev, spotifyUrl: url }))}
                            spotifyId={formData.spotifyId}
                            setSpotifyId={(idObj) => setFormData(prev => ({ ...prev, spotifyId: idObj }))}
                          />
                        </motion.div>
                      )}

                      {formData.musicSource === 'youtube' && (
                        <motion.div key="youtube" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                          <MusicYouTube
                            url={formData.youtubeUrl}
                            setUrl={(url) => setFormData(prev => ({ ...prev, youtubeUrl: url }))}
                            videoId={formData.youtubeId}
                            setVideoId={(id) => setFormData(prev => ({ ...prev, youtubeId: id }))}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                </motion.div>
              )}

              {/* Step 5: Craft Your Letter */}
              {step === 5 && (
                <motion.div key="step5" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                  <h2>Craft Your Letter</h2>
                  <p>Write a beautiful message that updates live on the right.</p>

                  {saveError && (
                    <div className="error-banner">
                      <p>Error saving: {saveError}</p>
                    </div>
                  )}

                  <form className="creator-form" onSubmit={e => e.preventDefault()}>
                    <div className="form-group">
                      <label>Main Message</label>
                      <textarea
                        name="message" value={formData.message} onChange={handleChange}
                        placeholder="Write your heart out..." className="glass-input message-input"
                      />
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bottom-nav">
            {step < 5 && (
              <button
                className={`next-btn premium-glow-btn ${step === 1 && !formData.lovedOneName.trim() ? 'disabled' : ''}`}
                onClick={handleNext}
                disabled={step === 1 && !formData.lovedOneName.trim()}
              >
                <span>Next Step</span>
                <HiArrowRight size={20} className="next-icon" />
                <div className="glow-effect"></div>
              </button>
            )}

            {step === 5 && (
                <button
                  className={`premium-glow-btn save-btn ${isSaving ? 'saving' : ''}`}
                  onClick={handleSaveAndGenerate}
                  disabled={isSaving || hasPendingImageUploads || hasFailedImageUploads}
                >
                  <span>
                    {isSaving ? 'Saving...' : hasPendingImageUploads ? 'Preparing Images...' : 'Save & Generate Link'}
                  </span>
                  {!isSaving && <div className="glow-effect"></div>}
                </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Live Mobile Preview */}
      <div className="creator-preview-section">
        <motion.div className="preview-sticky-container" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
          <div className="preview-header"><HiDeviceMobile size={24} /><span>Live Mobile Preview</span></div>

          <div className="mobile-frame glass-panel">
            <div className="mobile-notch"></div>

            <div className="mobile-screen paper-texture">
              <div className="theme-glow-overlay" style={{ background: selectedThemeObj?.gradient }}></div>

              <div className="preview-content">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewGreeting + formData.message + previewSignoff + formData.specialDate + formData.theme + formData.images.length}
                    initial={{ opacity: 0.5, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.3 }}
                    className="live-letter-text"
                  >
                    {formData.specialDate && <div className="preview-date">{new Date(formData.specialDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>}

                    {formData.images.length > 0 && (
                      <div className="preview-image-grid">
                        {formData.images.map((img, i) => (
                          <div key={img.id} className={`preview-img-wrapper ${i % 3 === 0 ? 'large' : ''}`}><img src={img.url} alt="memory" /></div>
                        ))}
                      </div>
                    )}

                    <div className="preview-greeting">{previewGreeting}</div>
                    <div className="preview-message">{formData.message}</div>
                    <div className="preview-signoff">{previewSignoff}</div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                {renderPreviewMusicIndicator()}
              </AnimatePresence>

            </div>
            <div className="mobile-home-indicator"></div>
          </div>
        </motion.div>
      </div>

      {/* Share Center Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="share-center-modal glass-panel" initial={{ scale: 0.8, opacity: 0, y: 50 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ type: "spring", damping: 25, stiffness: 300 }}>

              <div className="success-icon-wrapper check-animated">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}>
                  <FaCheckCircle size={50} className="success-icon" />
                </motion.div>
              </div>

              <h2>Letter Created Successfully!</h2>
              <p>Your personalized digital letter has been created successfully.</p>

              <div className="link-box">
                <input type="text" readOnly value={getGeneratedLetterUrl(draftId)} />
              </div>

              <div className="primary-actions-grid">
                <button className="primary-action-btn copy-btn" onClick={copyToClipboard}>
                  Copy Link
                </button>
                <button className="primary-action-btn open-btn premium-glow-btn" onClick={() => window.open(getGeneratedLetterUrl(draftId), '_blank')}>
                  <span>Open Letter</span>
                  <div className="glow-effect"></div>
                </button>
                <button className="primary-action-btn download-qr-btn" onClick={downloadQRCode}>
                  <FaDownload size={16} /> QR Code
                </button>
              </div>

              {/* Hidden QR Canvas for Download */}
              <div style={{ display: 'none' }}>
                <QRCodeCanvas id="qr-canvas" value={getGeneratedLetterUrl(draftId)} size={512} bgColor={"#ffffff"} fgColor={"#000000"} level="H" />
              </div>

              <div className="social-share-section">
                <div className="share-center-grid">
                  <button
                    className="social-card whatsapp-card"
                    onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(getShareMessage(draftId))}`, '_blank')}
                  >
                    <FaWhatsapp size={24} /> <span>WhatsApp</span>
                  </button>

                  <button
                    className="social-card telegram-card"
                    onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(getGeneratedLetterUrl(draftId))}&text=${encodeURIComponent('I created something special for you!')}`, '_blank')}
                  >
                    <FaTelegramPlane size={24} /> <span>Telegram</span>
                  </button>

                  <button
                    className="social-card facebook-card"
                    onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getGeneratedLetterUrl(draftId))}`, '_blank')}
                  >
                    <FaFacebookF size={24} /> <span>Facebook</span>
                  </button>

                  <button
                    className="social-card email-card"
                    onClick={() => window.location.href = `mailto:?subject=${encodeURIComponent('A Special WishCraft Letter Awaits')}&body=${encodeURIComponent(getShareMessage(draftId))}`}
                  >
                    <FaEnvelope size={24} /> <span>Email</span>
                  </button>

                  {navigator.share && (
                    <button className="social-card native-card" onClick={handleNativeShare}>
                      <FaShareAlt size={24} /> <span>Share</span>
                    </button>
                  )}
                </div>
              </div>

              <button className="close-btn mt-20" onClick={() => setShowSuccessModal(false)}>Keep Editing</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>
      <Footer variant="compact" />
    </div>
  );
};

export default Creator;
