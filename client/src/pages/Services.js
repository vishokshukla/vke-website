import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './Services.css';

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [active, setActive]     = useState(null);

  useEffect(() => {
    fetch('/api/services')
      .then(r => r.json())
      .then(d => { if (d.success && d.data.length > 0) setServices(d.data); else setServices(DEFAULT_SERVICES); })
      .catch(() => setServices(DEFAULT_SERVICES))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading" style={{paddingTop:120}}><div className="spinner"/><p>Loading...</p></div>;

  return (
    <div style={{ paddingTop:70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">What We Do</div>
          <h1 className="fade-up-d2">Our <span>Services</span></h1>
          <p className="fade-up-d3">End-to-end fire protection — design, supply, installation, testing and annual maintenance contracts</p>
        </div>
      </div>

      <div style={{ padding:'2rem 0 1rem' }}>
        <div className="container">
          <p style={{ color:'var(--smoke)', fontSize:'1.05rem', lineHeight:1.8, fontStyle:'italic', textAlign:'center', maxWidth:800, margin:'0 auto' }}>
            V K Engineering provides a complete portfolio of fire safety systems. Every installation is backed by our commitment to quality and long-term service relationships.
          </p>
        </div>
      </div>

      <section className="services-page-list">
        <div className="container">
          {services.map((s, i) => (
            <div className={`svc-block ${i%2===1?'svc-reverse':''} ${active===s._id?'expanded':''}`} key={s._id||i}>
              <div className="svc-visual">
                <div className="svc-icon-big">{s.icon}</div>
                <div className="svc-no">{String(s.no||i+1).padStart(2,'0')}</div>
              </div>
              <div className="svc-content">
                <div className="svc-title">{s.title}</div>
                <div className="svc-summary">{s.summary}</div>
                <div className={`svc-body ${active===s._id?'open':''}`}>{s.body}</div>
                <div className="svc-tags">
                  {s.tags?.map(t=><span className="tag" key={t}>{t}</span>)}
                </div>
                {s.body && (
                  <button className="svc-toggle" onClick={()=>setActive(active===s._id?null:s._id)}>
                    {active===s._id?'− Read Less':'+ Read More'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background:'var(--steel-mid)', padding:'4rem 0', borderTop:'1px solid var(--steel-border)' }}>
        <div className="container" style={{ textAlign:'center' }}>
          <div className="section-eyebrow" style={{justifyContent:'center'}}>Get Started</div>
          <h2 className="section-title" style={{ marginBottom:'1rem' }}>Need a Custom <span>Solution?</span></h2>
          <p style={{ color:'var(--smoke)', fontStyle:'italic', marginBottom:'2rem' }}>We assess your premises and design the optimal fire protection system for your budget and compliance needs.</p>
          <div style={{ display:'flex', gap:'1rem', justifyContent:'center', flexWrap:'wrap' }}>
            <Link to="/contact" className="btn-primary">Get a Free Consultation →</Link>
            <Link to="/projects" className="btn-outline">View Our Projects</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

// Fallback if no services in DB yet
const DEFAULT_SERVICES = [
  { _id:'1', no:1, icon:'🔔', title:'Conventional & Addressable Fire Alarm System', summary:'Complete fire alarm solutions from basic zone panels to fully addressable intelligent systems.', body:'Fire alarms are a legal requirement for commercial buildings. We provide supply, installation and maintenance of both conventional zone-based and modern addressable fire alarm systems.', tags:['Conventional','Addressable','Supply','Installation','AMC'] },
  { _id:'2', no:2, icon:'🚒', title:'Fire Pumps & Fire Hose Reels / Hydrant System', summary:'Wet & dry riser systems, hose reels, pump sets and complete fire hydrant networks.', body:'We offer complete installation of wet and dry riser fire hydrant systems, hose reel systems and sprinkler systems. Services include design, supply, installation, testing and maintenance.', tags:['Wet Riser','Dry Riser','Hose Reels','Jockey Pumps','Design & Testing'] },
  { _id:'3', no:3, icon:'💧', title:'Water & Foam Sprinkler Systems', summary:'Automatic sprinkler systems that react instantly to suppress fires before they spread.', body:'Properly installed automatic fire sprinkler systems help save lives. We install upright, pendant, sidewall and concealed types across all building categories.', tags:['Upright','Pendant','Sidewall','Concealed','Foam Sprinkler'] },
  { _id:'4', no:4, icon:'🧯', title:'Portable & Mobile Fire Extinguishers', summary:'All classes of fire extinguishers supplied, installed and serviced.', body:'We supply foam, water, CO2, dry powder, automatic and wet chemical extinguishers. Refilling, testing and AMC services available.', tags:['Foam','Water','CO2','Powder','Wet Chemical','Automatic'] },
  { _id:'5', no:5, icon:'🌬️', title:'Fire Exhaust & Smoke Management Systems', summary:'Mechanical smoke extraction and fire exhaust ventilation for safe evacuation.', body:'Fire exhaust systems extract toxic smoke and hot gases from occupied spaces — keeping escape routes clear during evacuation. We design, supply and install complete duct systems, pressurisation systems and smoke spill systems.', tags:['Smoke Extraction','Duct Systems','Pressurisation','Atrium','NBC Compliant'] },
  { _id:'6', no:6, icon:'🚪', title:'Fire Doors & Fire-Rated Assemblies', summary:'Certified fire-rated door supply and installation for all occupancy types.', body:'Fire doors compartmentalise buildings, preventing spread of fire and smoke for 30, 60 or 120 minutes. We supply steel and timber fire doors, frames, hardware, panic bars and glazed panels. All doors conform to IS 3614 standards.', tags:['30/60/120 min rated','Steel','Timber','IS 3614','Inspection'] },
  { _id:'7', no:7, icon:'☁️', title:'CO2 & Foam Suppression Systems', summary:'Fixed CO2 and foam systems for industrial and chemical fire risks.', body:'Foam fire protection forms a coherent floating blanket on flammable liquids to prevent fires by excluding air and cooling the fuel. CO2 total flooding systems are installed for enclosed electrical spaces.', tags:['High Expansion Foam','Fixed CO2','Tank Farm','Transformer Rooms'] },
  { _id:'8', no:8, icon:'🌊', title:'Water Mist, Dry Powder & Deluge Systems', summary:'Advanced suppression systems for specialised fire risks and large hazard areas.', body:'Water Mist systems force water through micro nozzles at very high pressure creating a mist that extinguishes by cooling and oxygen displacement. Deluge systems open all heads simultaneously for rapid application.', tags:['Water Mist','Dry Powder','Deluge','Kitchen Hood','High-Hazard'] },
  { _id:'9', no:9, icon:'⚗️', title:'FM-200 Gas Extinguishing System', summary:'Clean agent fire suppression with zero damage to sensitive equipment.', body:'FM-200 is stored as a liquid, vaporizes and floods the hazard area as a gas — extinguishing fire in seconds without damaging electronics or leaving residue. Ideal for server rooms, data centres and switch rooms.', tags:['Clean Agent','Server Rooms','Data Centres','No Residue'] },
];
