import React from 'react';
import { Link } from 'react-router-dom';
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { HiMail, HiPhone } from 'react-icons/hi';
import { siteConfig } from '../../config/siteConfig';
import './Footer.css';

const productLinks = [
  ['Create a Letter', '/create'],
  ['Occasions', '/#occasions'],
  ['Designs', '/#designs'],
  ['How It Works', '/#how-it-works'],
  ['Features', '/#features']
];

const legalLinks = [
  ['Privacy', '/privacy'],
  ['Terms', '/terms']
];

const FooterBrand = () => (
  <div className="site-footer__brand-block">
    <Link to="/" className="site-footer__brand" aria-label={`${siteConfig.brandName} home`}>
      <span className="site-footer__mark" aria-hidden="true" />
      <span>{siteConfig.brandName}</span>
    </Link>
    <p className="site-footer__tagline">{siteConfig.tagline}</p>
  </div>
);

const Footer = ({ variant = 'default' }) => {
  const currentYear = new Date().getFullYear();
  const isCompact = variant === 'compact';
  const socialLinks = [
    siteConfig.instagramUrl && ['Instagram', siteConfig.instagramUrl, FaInstagram],
    siteConfig.githubUrl && ['GitHub', siteConfig.githubUrl, FaGithub],
    siteConfig.linkedinUrl && ['LinkedIn', siteConfig.linkedinUrl, FaLinkedinIn]
  ].filter(Boolean);

  if (isCompact) {
    return (
      <footer className="site-footer site-footer--compact">
        <div className="site-footer__compact-inner">
          <FooterBrand />
          <nav className="site-footer__links" aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/create">Create</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </nav>
          <div className="site-footer__meta">
            <p className="site-footer__credit">Crafted with care by Faiz Sayyed</p>
            <p className="site-footer__copyright">&copy; {currentYear} {siteConfig.brandName}</p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer site-footer--complete">
      <div className="site-footer__inner">
        <div className="site-footer__column site-footer__column--brand">
          <FooterBrand />
          {socialLinks.length > 0 && (
            <div className="site-footer__socials" aria-label="Social links">
              {socialLinks.map(([label, url, Icon]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label}>
                  <Icon size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="site-footer__column">
          <h2>Product</h2>
          <nav aria-label="Product links">
            {productLinks.map(([label, href]) => <Link key={label} to={href}>{label}</Link>)}
          </nav>
        </div>

        <div className="site-footer__column">
          <h2>Support</h2>
          <nav aria-label="Support links">
            <Link to="/#faq">FAQ</Link>
            {siteConfig.contactEmail && <a href={`mailto:${siteConfig.contactEmail}`}><HiMail size={15} aria-hidden="true" /> Contact Email</a>}
            {siteConfig.contactPhone && <a href={`tel:${siteConfig.contactPhone}`}><HiPhone size={15} aria-hidden="true" /> Contact Number</a>}
            {siteConfig.githubUrl && <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer"><FaGithub size={15} aria-hidden="true" /> GitHub</a>}
            {siteConfig.linkedinUrl && <a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer"><FaLinkedinIn size={15} aria-hidden="true" /> LinkedIn</a>}
          </nav>
        </div>

        <div className="site-footer__column">
          <h2>Legal</h2>
          <nav aria-label="Legal links">
            {legalLinks.map(([label, href]) => <Link key={label} to={href}>{label}</Link>)}
          </nav>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p className="site-footer__credit">Crafted with care by Faiz Sayyed</p>
        <p className="site-footer__copyright">&copy; {currentYear} {siteConfig.brandName}</p>
      </div>
    </footer>
  );
};

export default Footer;
