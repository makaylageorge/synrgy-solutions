import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Leaf } from 'lucide-react';
import { services } from './content.js';

const steps = [
  { name: 'Create', image: 'design.jpg', eyebrow: '01 / From possibility to place', title: 'Give your vision roots.', text: 'Bring ecology, design, and community together. We build the right team for your site, from early ideas and grant support to engineering, permitting, and construction.', link: '/solutions#create' },
  { name: 'Maintain', image: 'maintenance.jpg', eyebrow: '02 / Built for the long term', title: 'Restoration is a relationship.', text: 'A thriving ecosystem needs continued care. Seasonal monitoring, hands-on maintenance, and data collection help sites evolve alongside the communities that steward them.', link: '/solutions#maintain' },
  { name: 'Educate', image: 'education.jpg', eyebrow: '03 / Knowledge that grows', title: 'Make stewardship shared.', text: 'Connect people to the places they care about through workshops, field trips, workforce development, and community outreach. Lasting change begins with participation.', link: '/solutions#educate' },
];

export function StudioHero() {
  return <section className="studio-hero">
    <div className="hero-landscape" aria-hidden="true" />
    <div className="container hero-content"><p className="eyebrow">Ecological restoration / Biophilic design / Community</p><h1>Solutions that Renew<br /><em>People and Planet</em></h1><p className="hero-description">A better future isn't just possible.<br />It's something we can grow together.</p><div className="hero-actions"><Link className="button-gold" to="/contact-us">Start a Conversation <ArrowUpRight aria-hidden="true" size={20} /></Link><Link className="hero-secondary" to="/solutions">Explore Our Solutions <ArrowRight aria-hidden="true" size={20} /></Link></div><a className="hero-scroll" href="#principles">Discover our approach <span aria-hidden="true">↓</span></a></div>
    <div className="hero-caption"><Leaf aria-hidden="true" size={18} /> Rooted in ecology. Connected by community.</div>
  </section>;
}

export function Partnership() {
  const [selected, setSelected] = useState(0);
  const step = steps[selected];
  return <section className="partnership"><div className="container"><div className="section-header"><div><p className="eyebrow">A connected approach</p><h2>Not a single project.<br /><em>A living partnership.</em></h2></div><p>From the first conversation to long-term stewardship, each stage strengthens the next.</p></div><div className="process-controls" role="group" aria-label="Partnership stages">{steps.map((item, index) => <button key={item.name} type="button" aria-pressed={selected === index} aria-controls="process-detail" onClick={() => setSelected(index)}><span>0{index + 1}</span>{item.name}<ArrowUpRight aria-hidden="true" size={22} /></button>)}</div><div className="process-detail" id="process-detail"><img src={'/assets/' + step.image} alt={step.name + ' - Synrgy ecological services'} /><div className="process-copy" aria-live="polite" aria-atomic="true"><p className="eyebrow">{step.eyebrow}</p><h3>{step.title}</h3><p>{step.text}</p><Link className="support-link" to={step.link}>Explore {step.name}<ArrowRight aria-hidden="true" size={20} /></Link></div></div></div></section>;
}

export function FieldGallery({ compact = false }) {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'Design', 'Community', 'Stewardship'];
  const visible = services.map((service, index) => ({ ...service, category: categories[index + 1] })).filter(item => filter === 'All' || item.category === filter);
  return <section className={'field-gallery ' + (compact ? 'compact-gallery' : '')}><div className="container"><div className="section-header"><div><p className="eyebrow">A closer look</p><h2>Where vision<br /><em>meets the living world.</em></h2></div><p>A window into Synrgy's approach: thoughtful design, community connection, and hands-on ecological care.</p></div><div className="gallery-filters" role="group" aria-label="Filter field gallery">{categories.map(category => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>)}</div><p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'image' : 'images'} shown</p><div className="field-grid">{visible.map(item => <article className="field-card" key={item.title}><div className="field-image"><img src={'/assets/' + item.image} alt={item.title + ' - existing Synrgy website imagery'} loading="lazy" /><span>{item.category}</span></div><h3>{item.title}</h3><Link to="/solutions">Explore this service <ArrowUpRight size={18} aria-hidden="true" /></Link></article>)}</div><p className="gallery-note">Imagery from the existing Synrgy website. Detailed project stories and outcomes will be added as they become available.</p>{compact && <Link className="support-link" to="/projects">Explore Our Work <ArrowRight size={20} aria-hidden="true" /></Link>}</div></section>;
}

export function ConversationBanner() {
  return <section className="conversation-banner"><div className="container"><p className="eyebrow">Your next chapter</p><h2>What could we<br /><em>grow together?</em></h2><p>A place to restore. An idea to explore.<br />A community to bring together. Let's talk.</p><Link className="button-gold" to="/contact-us">Start a Conversation <ArrowUpRight size={20} aria-hidden="true" /></Link></div></section>;
}

export function EnquiryGuide() {
  return <fieldset className="enquiry-guide"><legend>What would you like to explore?</legend><p>Select any that fit. It's okay if you're still figuring it out.</p><div>{['Design & Build', 'Community & Education', 'Monitoring & Maintenance'].map(service => <label key={service}><input type="checkbox" name="interests" value={service} /><span>{service}</span></label>)}</div></fieldset>;
}
