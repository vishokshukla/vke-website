import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top container">
        <div className="footer-brand">
          <Logo size={42} textSize="1.2rem" />
          <p>Specialists in fire fighting, fire alarm, fire exhaust, fire doors and fabrication work. Serving Uttar Pradesh since 1997.</p>
          <div className="footer-tagline">"Making the place around you Safer"</div>
        </div>
        <div className="footer-col">
          <div className="footer-heading">Quick Links</div>
          <ul className="footer-links">
            {[['/', 'Home'],['/about','About Us'],['/services','Services'],['/projects','Projects'],['/gallery','Gallery'],['/contact','Contact']].map(([to, label]) => (
              <li key={to}><Link to={to}>{label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <div className="footer-heading">Services</div>
          <ul className="footer-links">
            {['Fire Alarm Systems','Fire Hydrant','Sprinkler Systems','Fire Extinguishers','Fire Exhaust Systems','Fire Doors','FM-200 Gas System'].map(s => (
              <li key={s}><Link to="/services">{s}</Link></li>
            ))}
          </ul>
        </div>
        <div className="footer-col footer-contact">
          <div className="footer-heading">Contact</div>
          <div className="contact-item">
            <span>📍</span>
            <span>Moh. Nichi Bhood, Ward No.8, Near PWD, Gola Gokarannath, Kheri, UP – 262802</span>
          </div>
          <div className="contact-item">
            <span>📞</span>
            <a href="tel:+918299138247">+91 8299138247</a>
          </div>
          <div className="contact-item">
            <span>📞</span>
            <a href="tel:+919839452401">+91 9839452401</a>
          </div>
          <div className="contact-item">
            <span>✉️</span>
            <a href="mailto:shuklavinod751@gmail.com">shuklavinod751@gmail.com</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom container">
        <span>© {new Date().getFullYear()} V K Engineering. All rights reserved.</span>
        <span>GST: 09CDLPS0999C1Z0 &nbsp;|&nbsp; PAN: CDLPS0999C</span>
      </div>
    </footer>
  );
}
