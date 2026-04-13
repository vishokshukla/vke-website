import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './Projects.css';

const ALL_PROJECTS = [
  {no:1,name:"Bajaj Hindusthan Limited",location:"Paliya, Gola, Kumbhi, Hariyanva (Kheri & Hardoi)",system:"Fabrication, Erection, Dismantling & Pipeline Installation",tags:["fabrication"],status:"completed"},
  {no:2,name:"Punjab National Bank",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:3,name:"Dr. Shakuntala Mishra University",location:"Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:4,name:"N.C.C.",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:5,name:"Babu Banarasi Das University",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:6,name:"Eveready",location:"Aishbagh, Lucknow",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:7,name:"S.L.D.C.",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:8,name:"Local Body",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:9,name:"Town and Country Planning Dept.",location:"Lucknow",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:10,name:"Vivekananda Hospital",location:"Lucknow",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:11,name:"Savvy – Grand Hotel",location:"Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:12,name:"Eldeco Corporate Tower",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:13,name:"Ansal Mendos",location:"Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:14,name:"RG Euphoria",location:"Vrindavan, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:15,name:"Antas Mall",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:16,name:"200 Bed Hospital",location:"Gomti Nagar, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:17,name:"Aravali",location:"Vrindavan, Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:18,name:"Madhav Kuteer (Vrindavan Chandrodaya Mandir)",location:"Vrindavan, Mathura",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:19,name:"The Akshayapatra Foundation",location:"Lucknow",system:"Fire Hydrant, Fire Alarm & Sprinkler System",tags:["hydrant","sprinkler","alarm"],status:"completed"},
  {no:20,name:"Lucknow Metro Rail Corporation (Underground & Elevated)",location:"Lucknow",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:21,name:"Harjas Hotel",location:"Gola Gokarannath, Kheri",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:22,name:"Sri Narayan Auto",location:"Gola Gokarannath, Kheri",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:23,name:"Sri Siddhi Vinayak Palace",location:"Gola Gokarannath, Kheri",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:24,name:"Mosaram Enterprises Limited",location:"Lakhimpur, Kheri",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:25,name:"B. R. Cold Storage",location:"Gola Gokarannath, Kheri",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:26,name:"Varanasi Convention Centre",location:"Sigra, Varanasi",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:27,name:"Kanpur Metro",location:"Kanpur",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:28,name:"Chandrani Hospital",location:"Lakhimpur, Kheri",system:"Fire Hydrant, Sprinkler & Fire Alarm",tags:["hydrant","sprinkler","alarm"],status:"completed"},
  {no:29,name:"Srajan Institute of Pharmacy",location:"Oel, Lakhimpur",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:30,name:"Chaudhary Bechelal College",location:"Dhaurahara, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:31,name:"Prerna Hospital",location:"Palia Kalan, Lakhimpur",system:"Fire Hydrant, Sprinkler & Fire Alarm",tags:["hydrant","sprinkler","alarm"],status:"completed"},
  {no:32,name:"Vedanta Hospital",location:"Lakhimpur Kheri",system:"Fire Hydrant, Sprinkler & Fire Alarm",tags:["hydrant","sprinkler","alarm"],status:"completed"},
  {no:33,name:"District Hospital",location:"Oel, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:34,name:"Jungle Heritage Resort",location:"Bhira, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:35,name:"Tiger Lily Resort",location:"Bhira, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:36,name:"Reliance Smart Bazar",location:"Gola, Lakhimpur",system:"Fire Hydrant, Sprinkler & Fire Alarm",tags:["hydrant","sprinkler","alarm"],status:"completed"},
  {no:37,name:"V-Mart",location:"Gola, Lakhimpur",system:"Fire Hydrant, Sprinkler & Fire Alarm",tags:["hydrant","sprinkler","alarm"],status:"completed"},
  {no:38,name:"Sanjeevani Hospital",location:"Gola, Lakhimpur",system:"Fire Hydrant & Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:39,name:"Sunshine Hospital & Trauma Centre",location:"Gola, Lakhimpur & Sitapur",system:"Fire Hydrant & Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:40,name:"Shifa College of Medical Sciences",location:"Lakhimpur Kheri",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:41,name:"Anant Hospital",location:"Lakhimpur Kheri",system:"Fire Hydrant & Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:42,name:"Srajan Hospital",location:"Lakhimpur Kheri",system:"Fire Hydrant & Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:43,name:"Gola Fun City Water Park",location:"Gola, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:44,name:"Harkishan Degree College",location:"Gola, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:45,name:"Mamaji Namkeen Factory",location:"Gola, Lakhimpur",system:"Fire Hydrant System",tags:["hydrant"],status:"completed"},
  {no:46,name:"Dasmesh Charitable Eye Hospital",location:"Mahegapur, Palia Kalan",system:"Fire Hydrant & Sprinkler System",tags:["hydrant","sprinkler"],status:"completed"},
  {no:47,name:"One Beat Medical College",location:"Bhira, Lakhimpur",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"ongoing"},
  {no:48,name:"Alluring Resort",location:"Palia Kalan, Lakhimpur",system:"Fire Hydrant and Sprinkler System",tags:["hydrant","sprinkler"],status:"ongoing"},
];

const FILTERS = [
  { key: 'all', label: 'All Projects' },
  { key: 'hydrant', label: 'Fire Hydrant' },
  { key: 'sprinkler', label: 'Sprinkler' },
  { key: 'alarm', label: 'Fire Alarm' },
  { key: 'fabrication', label: 'Fabrication' },
  { key: 'ongoing', label: 'Ongoing' },
];

export default function Projects() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = ALL_PROJECTS.filter(p => {
    const matchFilter = filter === 'all'
      ? true
      : filter === 'ongoing'
      ? p.status === 'ongoing'
      : p.tags.includes(filter);
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q) || p.system.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div style={{ paddingTop: 70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Our Track Record</div>
          <h1 className="fade-up-d2">Completed <span>Projects</span></h1>
          <p className="fade-up-d3">48+ projects across UP — metro networks, hospitals, universities, hotels and more</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="projects-stats-bar">
        <div className="container projects-stats-inner">
          {[
            ['46+', 'Completed'],
            ['2', 'Ongoing'],
            ['UP', 'State-wide'],
            ['27+', 'Years Active'],
          ].map(([n, l]) => (
            <div className="ps-stat" key={l}>
              <span className="ps-num">{n}</span>
              <span className="ps-label">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <section className="projects-section">
        <div className="container">
          {/* Controls */}
          <div className="projects-controls">
            <div className="filter-row">
              {FILTERS.map(f => (
                <button
                  key={f.key}
                  className={`filter-btn ${filter === f.key ? 'active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <input
              className="search-input"
              type="text"
              placeholder="🔍  Search projects..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Count */}
          <div className="results-count">
            Showing <strong>{filtered.length}</strong> projects
          </div>

          {/* Table */}
          <div className="projects-table-wrap">
            <table className="projects-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Project Name</th>
                  <th>Location</th>
                  <th>System Installed</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.no}>
                    <td className="td-no">{String(p.no).padStart(2, '0')}</td>
                    <td className="td-name">{p.name}</td>
                    <td className="td-loc"><span className="loc-pin">📍</span>{p.location}</td>
                    <td className="td-sys">{p.system}</td>
                    <td>
                      <span className={`status-badge ${p.status}`}>
                        {p.status === 'ongoing' ? '● Ongoing' : '✓ Done'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--smoke)' }}>No projects match your search.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--steel-mid)', padding: '4rem 0', borderTop: '1px solid var(--steel-border)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>Your Project Could Be <span>Next</span></h2>
          <p style={{ color: 'var(--smoke)', fontStyle: 'italic', marginBottom: '2rem' }}>Contact us to discuss your fire protection requirements</p>
          <Link to="/contact" className="btn-primary">Send an Enquiry →</Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
