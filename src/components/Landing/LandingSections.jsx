import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  HiAcademicCap,
  HiArrowRight,
  HiCake,
  HiCheckCircle,

  HiHeart,
  HiMail,
  HiMusicNote,
  HiPhotograph,
  HiShare,
  HiSparkles,
  HiSun,
  HiUserGroup,
  HiWifi
} from 'react-icons/hi';
import './LandingSections.css';

const occasionCards = [
  { name: 'Birthday', template: 'birthday', icon: HiCake, description: 'Celebrate their day with warmth and surprise.' },
  { name: 'Love Letter', template: 'love', icon: HiHeart, description: 'Turn affection into a lasting keepsake.' },
  { name: 'Friendship', template: 'friendship', icon: HiUserGroup, description: 'Honor the people who make life lighter.' },
  { name: 'Apology', template: 'apology', icon: HiMail, description: 'Say sorry with honesty and care.' },
  { name: 'Anniversary', template: 'anniversary', icon: HiSparkles, description: 'Remember the journey you share.' },
  { name: 'Graduation', template: 'graduation', icon: HiAcademicCap, description: 'Celebrate effort, growth and new beginnings.' },
  { name: 'Thank You', template: 'thankyou', icon: HiCheckCircle, description: 'Express gratitude in a meaningful way.' },
  { name: 'Congratulations', template: 'congratulations', icon: HiSun, description: 'Make their achievement feel unforgettable.' }
];

const designs = [
  {
    id: 'classic',
    name: 'Classic Elegance',
    description: 'A timeless letter experience with warm paper textures, refined serif typography and gentle transitions.',
    cta: 'Use Classic'
  },
  {
    id: 'cinematic',
    name: 'Cinematic Memories',
    description: 'An immersive fullscreen journey using large photographs, dramatic transitions and atmospheric effects.',
    cta: 'Use Cinematic'
  },
  {
    id: 'minimal',
    name: 'Modern Minimal',
    description: 'A clean contemporary presentation with spacious layouts, refined cards and subtle motion.',
    cta: 'Use Minimal'
  }
];

const features = [
  ['Personalized messages', HiMail],
  ['Maximum five photographs', HiPhotograph],
  ['YouTube and Spotify support', HiMusicNote],
  ['Multiple occasions', HiSparkles],
  ['Three visual styles', HiCheckCircle],
  ['Live mobile preview', HiWifi],
  ['Dynamic Receiver experience', HiArrowRight],
  ['Private shareable links', HiShare],
  ['Dark and Light Mode', HiSun],
  ['Cloud-hosted images', HiPhotograph]
];

const faqs = [
  ['What is WishCraft?', 'WishCraft is a digital letter creator that lets you combine a personal message, photographs, music, themes and animations into one shareable experience.'],
  ['How do I create a letter?', 'Choose an occasion and design, complete the five creator steps, preview the result, then select Save & Generate Link. WishCraft creates a unique link for the finished experience.'],
  ['What can I add to my letter?', 'You can add a personalized greeting, main message, sign-off, up to five photographs, an occasion theme and supported music from YouTube or Spotify.'],
  ['How do I share the finished letter?', 'After generating the letter, copy the public link and share it through WhatsApp, email, a QR code or any messaging application.'],
  ['Is the generated link private?', 'The link is not publicly listed or searchable inside WishCraft. However, anyone who receives the exact link can open it, so share it only with people you trust.'],
  ['Can I edit a letter after generating it?', 'Editing an already generated letter is not currently supported. To make changes, return to the creator and generate an updated version.'],
  ['How long does the generated link remain available?', 'There is currently no automatic expiry. The link remains available while WishCraft is hosted and its saved data remains active.'],
  ['Why does music not always start automatically?', 'Modern browsers may block sound until the visitor interacts with the page. Music should begin after the receiver taps or opens the digital gift.']
];

const Reveal = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

const SectionHeader = ({ eyebrow, title, description, titleId }) => (
  <Reveal className="landing-section-header">
    {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
    <h2 id={titleId}>{title}</h2>
    {description && <p>{description}</p>}
  </Reveal>
);

const DesignPreview = ({ id }) => {
  if (id === 'classic') {
    return (
      <div className="design-preview design-preview--classic" aria-hidden="true">
        <div className="classic-paper">
          <span>Dear You,</span>
          <strong>A quiet note, beautifully kept.</strong>
          <i />
        </div>
      </div>
    );
  }

  if (id === 'cinematic') {
    return (
      <div className="design-preview design-preview--cinematic" aria-hidden="true">
        <div className="cinematic-photo" />
        <div className="cinematic-title">Our Story</div>
      </div>
    );
  }

  return (
    <div className="design-preview design-preview--minimal" aria-hidden="true">
      <div className="minimal-line" />
      <div className="minimal-card" />
      <div className="minimal-card minimal-card--small" />
    </div>
  );
};

const LandingSections = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [selectedDesign, setSelectedDesign] = useState('classic');
  const [openFaq, setOpenFaq] = useState(0);
  const faqRefs = useRef([]);

  const goToCreate = (query = '') => navigate(`/create${query}`);
  const scrollToOccasions = () => document.querySelector('#occasions')?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });

  const handleFaqKeyDown = (event, index) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = (index + direction + faqs.length) % faqs.length;
    faqRefs.current[nextIndex]?.focus();
  };

  return (
    <>
      <section id="about" className="landing-section about-section" aria-labelledby="about-title">
        <SectionHeader
          eyebrow="About WishCraft"
          title={<>A beautiful way to say<br />what words alone cannot</>}
          description="WishCraft turns personal messages, photographs and music into memorable digital experiences that can be shared anywhere."
          titleId="about-title"
        />
        <div className="benefit-grid">
          {[
            ['Every letter is personal', 'Your words, photographs, occasion, theme and music come together in one unique experience.', HiHeart],
            ['Share it anywhere', 'Generate a private link and share it through WhatsApp, email, QR code or any messaging application.', HiShare],
            ['Made for every moment', 'Create letters for birthdays, friendships, apologies, anniversaries, graduations and more.', HiSparkles]
          ].map(([title, description, Icon]) => (
            <Reveal className="benefit-card glass-panel" key={title}>
              <Icon size={24} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="occasions" className="landing-section occasions-section" aria-labelledby="occasions-title">
        <SectionHeader
          eyebrow="Occasions"
          title="A letter for every moment"
          description="Choose the occasion and create something meaningful in just a few steps."
          titleId="occasions-title"
        />
        <div className="occasion-grid">
          {occasionCards.map(({ name, template, icon: Icon, description }) => (
            <Reveal key={template}>
              <button className="occasion-card" onClick={() => goToCreate(`?template=${template}`)}>
                <span className="occasion-icon"><Icon size={22} aria-hidden="true" /></span>
                <span className="occasion-copy">
                  <strong>{name}</strong>
                  <small>{description}</small>
                </span>
                <HiArrowRight className="occasion-arrow" size={18} aria-hidden="true" />
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="designs" className="landing-section designs-section" aria-labelledby="designs-title">
        <SectionHeader
          eyebrow="Design Styles"
          title="Choose how your story should feel"
          description="Select a visual direction. You can personalize the occasion, words, photos and music afterwards."
          titleId="designs-title"
        />
        <div className="design-grid" role="list">
          {designs.map((design) => (
            <Reveal key={design.id} className="design-card-wrap">
              <article className={`design-card ${selectedDesign === design.id ? 'selected' : ''}`}>
                <DesignPreview id={design.id} />
                <div className="design-card__body">
                  <h3>{design.name}</h3>
                  <p>{design.description}</p>
                  <button
                    type="button"
                    className="design-cta"
                    aria-pressed={selectedDesign === design.id}
                    onFocus={() => setSelectedDesign(design.id)}
                    onMouseEnter={() => setSelectedDesign(design.id)}
                    onClick={() => goToCreate(`?design=${design.id}`)}
                  >
                    {design.cta}
                    <HiArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="landing-section process-section" aria-labelledby="process-title">
        <SectionHeader eyebrow="How It Works" title="From your idea to their screen" titleId="process-title" />
        <div className="process-grid">
          {[
            ['Choose your moment', 'Select an occasion and visual design.'],
            ['Make it personal', 'Add your message, up to five photos and a YouTube or Spotify song.'],
            ['Generate and share', 'Create your private link and share it with someone special.']
          ].map(([title, description], index) => (
            <Reveal className="process-card" key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="features" className="landing-section features-section" aria-labelledby="features-title">
        <SectionHeader title="Everything you need to create something memorable" titleId="features-title" />
        <div className="feature-grid">
          {features.map(([label, Icon]) => (
            <Reveal className="feature-card" key={label}>
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="faq" className="landing-section faq-section" aria-labelledby="faq-title">
        <SectionHeader eyebrow="WishCraft" title="Frequently asked questions" titleId="faq-title" />
        <div className="faq-list">
          {faqs.map(([question, answer], index) => {
            const isOpen = openFaq === index;
            const panelId = `faq-panel-${index}`;
            return (
              <Reveal key={question}>
                <div className="faq-item">
                  <button
                    ref={(node) => { faqRefs.current[index] = node; }}
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    onKeyDown={(event) => handleFaqKeyDown(event, index)}
                  >
                    <span>{question}</span>
                    <span className="faq-symbol" aria-hidden="true">{isOpen ? '-' : '+'}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        className="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
                      >
                        <p>{answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="final-cta" className="landing-section final-cta-section" aria-labelledby="final-cta-title">
        <Reveal className="final-cta-panel">
          <p className="section-eyebrow">Begin WishCraft</p>
          <h2 id="final-cta-title">Some feelings deserve more than a normal message</h2>
          <p>Create a digital letter they can open, experience and remember.</p>
          <div className="final-cta-actions">
            <button className="premium-glow-btn" onClick={() => navigate('/create')}>
              <span>Create My Letter</span>
              <div className="glow-effect" />
            </button>
            <button type="button" className="secondary-hero-btn" onClick={scrollToOccasions}>Explore Occasions</button>
          </div>
        </Reveal>
      </section>
    </>
  );
};

export default LandingSections;
