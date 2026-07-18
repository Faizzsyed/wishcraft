import React from 'react';
import Background from '../../components/Background/Background';
import Footer from '../../components/Footer/Footer';
import './LegalPlaceholder.css';

const LegalPlaceholder = ({ title }) => (
  <div className="legal-page">
    <Background />
    <main className="legal-page__main">
      <section className="legal-page__panel glass-panel" aria-labelledby="legal-title">
        <span className="legal-page__eyebrow">WishCraft</span>
        <h1 id="legal-title">{title}</h1>
        <p>WishCraft's complete policy will be published before the public production launch.</p>
      </section>
    </main>
    <Footer variant="compact" />
  </div>
);

export default LegalPlaceholder;
