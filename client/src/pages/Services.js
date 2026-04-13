import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './Services.css';

const SERVICES = [
  {
    id: 'alarm',
    no: '01',
    icon: '🔔',
    title: 'Conventional & Addressable Fire Alarm System',
    summary: 'Complete fire alarm solutions — from basic zone panels to fully addressable intelligent systems.',
    body: 'Fire alarms are not just a practical necessity — they are a legal requirement for commercial buildings. V K Engineering provides the complete supply, installation and maintenance of both conventional zone-based and modern addressable fire alarm systems, ensuring your premises meet all legal and contractual obligations. Our systems include smoke detectors, heat detectors, manual call points, sounders and control panels from leading manufacturers.',
    tags: ['Conventional', 'Addressable', 'Supply', 'Installation', 'AMC', 'Smoke Detectors'],
  },
  {
    id: 'hydrant',
    no: '02',
    icon: '🚒',
    title: 'Fire Pumps & Fire Hose Reels / Hydrant System',
    summary: 'Wet & dry riser systems, hose reels, pump sets and complete fire hydrant networks.',
    body: 'We offer complete installation of wet and dry riser fire hydrant systems, hose reel systems and sprinkler systems. A fire hydrant/hose reel system consists of pipes, water tanks, pumps, hydrant outlets and hose reels in a building to provide a ready means to deliver a jet of water to any part of the building for firefighting. We provide a comprehensive range of services including design, supply, installation, testing and maintenance.',
    tags: ['Wet Riser', 'Dry Riser', 'Hose Reels', 'Jockey Pumps', 'Fire Pumps', 'Design & Testing'],
  },
  {
    id: 'sprinkler',
    no: '03',
    icon: '💧',
    title: 'Water & Foam Sprinkler Systems',
    summary: 'Automatic sprinkler systems that react instantly to suppress fires before they spread.',
    body: 'Properly installed and maintained automatic fire sprinkler systems help save lives. Because fire sprinkler systems react so quickly, they can dramatically reduce the heat, flames and smoke produced in a fire. Fire sprinklers have been around for more than a century, protecting commercial, industrial properties and public buildings. We install upright, pendant, sidewall and concealed types across all building categories.',
    tags: ['Upright', 'Pendant', 'Sidewall', 'Concealed', 'Foam Sprinkler', 'CPVC/MS Pipes'],
  },
  {
    id: 'extinguisher',
    no: '04',
    icon: '🧯',
    title: 'Portable & Mobile Fire Extinguishers',
    summary: 'All classes of fire extinguishers supplied, installed and serviced.',
    body: 'High quality fire protection equipment is a necessity for any commercial building. We are comprehensive suppliers of the most superior fire extinguishers from the most established manufacturers. We supply all kinds of fire extinguishers suited for every class of fire: Foam, Water, CO2, Dry Powder, Automatic and Wet Chemical Extinguishers. Refilling, testing and AMC services are also available.',
    tags: ['Foam', 'Water', 'CO2', 'Powder', 'Wet Chemical', 'Automatic', 'Refilling'],
  },
  {
    id: 'exhaust',
    no: '05',
    icon: '🌬️',
    title: 'Fire Exhaust & Smoke Management Systems',
    summary: 'Mechanical smoke extraction and fire exhaust ventilation to ensure safe evacuation.',
    body: 'A Fire Exhaust / Smoke Management System is a critical component of a building\'s passive and active fire protection strategy. In the event of a fire, these systems extract toxic smoke and hot gases from occupied spaces — keeping escape routes clear and protecting lives during evacuation. V K Engineering designs, supplies and installs complete fire exhaust duct systems, pressurisation systems for staircases and lobbies, smoke spill systems for atriums and large-volume spaces, and dedicated tunnel ventilation exhaust systems. All installations conform to IS/NBC and relevant fire safety codes.',
    tags: ['Smoke Extraction', 'Duct Systems', 'Staircase Pressurisation', 'Atrium Smoke Spill', 'Tunnel Exhaust', 'NBC Compliant'],
  },
  {
    id: 'firedoor',
    no: '06',
    icon: '🚪',
    title: 'Fire Doors & Fire-Rated Assemblies',
    summary: 'Certified fire-rated door supply and installation for all occupancy types.',
    body: 'Fire doors are an essential passive fire protection measure that compartmentalise a building, preventing the spread of fire and smoke between zones for a defined period — typically 30, 60 or 120 minutes. V K Engineering supplies and installs a comprehensive range of fire-rated door assemblies including steel fire doors, timber fire doors with intumescent seals, fire door frames and hardware, panic bars and automatic door closers, and glazed fire-rated vision panels. All our fire doors conform to IS 3614 standards and are certified by approved test bodies. We also carry out fire door inspections and compliance checks for existing installations.',
    tags: ['30/60/120 min rated', 'Steel Fire Doors', 'Timber Fire Doors', 'Panic Hardware', 'IS 3614 Certified', 'Inspection & AMC'],
  },
  {
    id: 'co2foam',
    no: '07',
    icon: '☁️',
    title: 'CO2 & Foam Suppression Systems',
    summary: 'Fixed CO2 and foam systems for industrial and chemical fire risks.',
    body: 'Foam used in fire protection is an aggregate of air-filled bubbles formed from aqueous solutions, of lower density than the lightest flammable liquids. It forms a coherent floating blanket on flammable and combustible liquids to prevent or extinguish fires by excluding air and cooling the fuel. Ideal for transformer rooms, tank farms, generator rooms and processing areas. CO2 total flooding systems are installed for enclosed electrical and machinery spaces.',
    tags: ['High Expansion Foam', 'Fixed CO2', 'Tank Farm Protection', 'Transformer Rooms', 'Generator Sets'],
  },
  {
    id: 'mist',
    no: '08',
    icon: '🌊',
    title: 'Water Mist, Dry Powder & Deluge Systems',
    summary: 'Advanced suppression systems for specialised fire risks and large hazard areas.',
    body: 'The Water Mist System forces water through micro nozzles at very high pressure to create a mist with the most effective firefighting drop size distribution. It extinguishes by cooling, heat absorption and inverting due to the expansion of water by over 1,700 times when it evaporates. Deluge Systems open all sprinkler heads simultaneously for rapid application, ideal for high-hazard areas. Kitchen Hood Systems suppress grease fires in commercial kitchens instantly.',
    tags: ['Water Mist', 'Dry Powder', 'Deluge', 'Kitchen Hood', 'High-Hazard Areas'],
  },
  {
    id: 'fm200',
    no: '09',
    icon: '⚗️',
    title: 'FM-200 Gas Extinguishing System',
    summary: 'Clean agent fire suppression with zero damage to sensitive equipment.',
    body: 'FM-200 is stored in cylinders as a liquid, pressurized with nitrogen. As the agent reaches the discharge nozzle, it vaporizes and floods the hazard area as a gas — extinguishing fire in seconds without damaging electronics or leaving residue. An FM-200 system provides an effective fire-extinguishing medium with modular hardware requiring minimal space. Ideal for server rooms, data centres, switch rooms, MCC rooms and archive rooms.',
    tags: ['Clean Agent', 'Server Rooms', 'Data Centres', 'Switchgear', 'No Residue', 'Nitrogen Pressurised'],
  },
];

export default function Services() {
  const [active, setActive] = useState(null);

  return (
    <div style={{ paddingTop: 70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">What We Do</div>
          <h1 className="fade-up-d2">Our <span>Services</span></h1>
          <p className="fade-up-d3">End-to-end fire protection — design, supply, installation, testing and annual maintenance contracts</p>
        </div>
      </div>

      {/* Services list */}
      <section className="services-page-list">
        <div className="container">
          {SERVICES.map((s, i) => (
            <div
              className={`svc-block ${i % 2 === 1 ? 'svc-reverse' : ''} ${active === s.id ? 'expanded' : ''}`}
              key={s.id}
            >
              <div className="svc-visual">
                <div className="svc-icon-big">{s.icon}</div>
                <div className="svc-no">{s.no}</div>
              </div>
              <div className="svc-content">
                <div className="svc-title">{s.title}</div>
                <div className="svc-summary">{s.summary}</div>
                <div className={`svc-body ${active === s.id ? 'open' : ''}`}>{s.body}</div>
                <div className="svc-tags">
                  {s.tags.map(t => <span className="tag" key={t}>{t}</span>)}
                </div>
                <button
                  className="svc-toggle"
                  onClick={() => setActive(active === s.id ? null : s.id)}
                >
                  {active === s.id ? '− Read Less' : '+ Read More'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--steel-mid)', padding: '4rem 0', borderTop: '1px solid var(--steel-border)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="section-eyebrow" style={{ justifyContent: 'center' }}>Get Started</div>
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>Need a Custom <span>Solution?</span></h2>
          <p style={{ color: 'var(--smoke)', fontStyle: 'italic', marginBottom: '2rem' }}>
            We assess your premises and design the optimal fire protection system for your budget and compliance needs.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact" className="btn-primary">Get a Free Consultation →</Link>
            <Link to="/projects" className="btn-outline">View Our Projects</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
