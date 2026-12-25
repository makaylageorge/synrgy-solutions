import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowRight, Droplets, Leaf, Mail, MapPin, Phone, Sprout } from 'lucide-react';
import { crew, policies, principles, services } from './content.js';
import { saveEnquiry } from './api/client.js';
import { ConversationBanner, EnquiryGuide, FieldGallery, Partnership, StudioHero } from './Studio.jsx';

function PrincipleCard({ principle }) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const id = principle.name.toLowerCase();
  return <article className={'principle ' + (open ? 'is-open ' : '') + (dismissed ? 'is-dismissed' : '')}>
    <button className="principle-card" aria-label={'Learn about ' + principle.name} aria-expanded={open} aria-describedby={id + '-detail'} onClick={() => { setDismissed(false); setOpen(!open); }} onMouseLeave={() => setDismissed(false)} onBlur={() => setDismissed(false)} onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); setDismissed(true); } }}>
      <img src={'/assets/' + principle.image} alt="" />
      <span className="principle-overlay" aria-hidden="true">{principle.text}</span>
      <span className="card-hint" aria-hidden="true">Explore <ArrowRight size={16} /></span>
    </button>
    <h2>{principle.name}</h2>
    <p id={id + '-detail'} className="sr-only">{principle.text}</p>
  </article>;
}

function Home() {
  return <>
    <StudioHero />
    <section id="principles" className="home-intro container">
      <p className="eyebrow">Three principles. One living world.</p>
      <h2 className="principles-title">Nature isn't separate from us.<br /><em>It's where we belong.</em></h2>
      <div className="principle-grid">{principles.map(principle => <PrincipleCard key={principle.name} principle={principle} />)}</div>
    </section>
    <section className="vision container">
      <h2 className="rule-heading">Grow Your Vision With Us</h2>
      <p>Synrgy Solutions is founded on environmental stewardship and social responsibility, working to reveal the unique role each part plays in strengthening the whole. To do this, we go beyond the traditional scope of restoration firms - serving not only as project designers and managers, but also as industry incubators, observers, and community partners.</p>
      <div className="approach-grid">
        {[{ name: 'Create', Icon: Droplets, text: 'Design and build biophilic biomes that enhance biodiversity and community well-being.' }, { name: 'Maintain', Icon: Leaf, text: 'Long-term restorative support, maintenance, and rigorous data collection.' }, { name: 'Educate', Icon: Sprout, text: 'Engage local stakeholders, nurture a workforce, and grow environmental awareness.' }].map(({ name, Icon, text }) => <Link className="approach" key={name} to={'/solutions#' + name.toLowerCase()}><Icon aria-hidden="true" strokeWidth={1.1} /><h3>{name}</h3><p>{text}</p></Link>)}
      </div>
    </section>
    <Partnership />
    <FieldGallery compact />
    <ConversationBanner />
  </>;
}

function Solutions() {
  return <div className="container solutions-page">
    <h1 className="rule-heading">Our Solutions</h1>
    <p className="page-intro">Synrgy Solutions helps bring your ecological project vision to life through expert services integrating biophilic design, regenerative principles, and long-term sustainability strategies. Our Create | Maintain | Educate approach is tailored for each site to balance ecology, culture, and community needs, ensuring lasting impact.</p>
    {services.map((service, index) => <section key={service.title} id={['create', 'educate', 'maintain'][index]} className={'service-section service-' + index}>
      {index !== 0 && <h2>{service.title}</h2>}
      <div className="service-panel">
        {index === 0 && <h2 className="vertical-title">{service.short}</h2>}
        <img src={'/assets/' + service.image} alt={['Ecological landscape design plan', 'Community members exploring a woodland trail', 'Restoration team monitoring a stream'][index]} />
        <div className="service-copy"><p>{service.text}</p><p>{service.extra}</p><Link className="support-link" to="/contact-us">Get Support <ArrowRight size={19} aria-hidden="true" /></Link></div>
      </div>
      <p className="offerings"><Link to="/contact-us">{service.offerings}</Link></p>
    </section>)}
    <blockquote>"The major problems in the world are the result of the difference between how nature works and the way people think." <cite>- Gregory Bateson</cite></blockquote>
  </div>;
}

function Crew() {
  return <div className="container crew-page"><h1 className="rule-heading">The Crew</h1><p className="page-intro">Bridging vision with action, our team combines strategic expertise, community-driven impact, and research-based innovation to drive meaningful environmental change. Together, their diverse strengths create a dynamic SYNRGY, making them a formidable force in sustainable development and environmental advocacy.</p><div className="crew-grid">{crew.map(person => <article className="crew-card" key={person.name}><img src={'/assets/' + person.image} alt={person.name} /><div><h2>{person.name}</h2><p className="role">{person.role}</p><p>{person.text}</p></div></article>)}</div><Link className="button-gold" to="/contact-us">Get Support <ArrowRight aria-hidden="true" size={20} /></Link></div>;
}

function Contact() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);
  const statusRef = useRef(null);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const interests = data.getAll('interests');
    data.delete('interests');
    const enquiry = Object.fromEntries(data);
    if (interests.length) enquiry.message = 'Interested in: ' + interests.join(', ') + '\n\n' + enquiry.message;
    setBusy(true); setStatus(''); setFailed(false);
    try { const result = await saveEnquiry(enquiry); setStatus(result.message); form.reset(); }
    catch (error) { setFailed(true); setStatus(error.message); }
    finally { setBusy(false); statusRef.current?.focus(); }
  }
  return <div className="container contact-page">
    <p className="eyebrow">Every living project starts with a conversation</p>
    <h1 className="rule-heading">Let's Talk About It</h1>
    <p className="page-intro">A better future is possible. Contact us to learn how to become involved yourself. Have a project you'd like to collaborate on?</p>
    <div className="contact-grid">
      <section className="contact-details" aria-label="Contact details"><h2>Grow your vision with us</h2><a href="mailto:contact@synrgy.eco"><Mail aria-hidden="true" />Contact@synrgy.eco</a><a href="tel:+14432979695"><Phone aria-hidden="true" />443-297-9695</a><a href="https://www.google.com/maps/search/?api=1&query=5111+Plainfield+Ave+Baltimore+MD+21206" target="_blank" rel="noreferrer"><MapPin aria-hidden="true" /><span>5111 Plainfield Ave<br />Baltimore, MD 21206<span className="sr-only"> (opens in a new tab)</span></span></a><h3>Opening Hours</h3><p>Monday - Friday<br />9:00 am - 5:00 pm</p></section>
      <form onSubmit={submit} className="contact-form">
        <p className="preview-notice"><strong>Local preview:</strong> this form saves test enquiries on this computer only. It does not send email.</p>
        <EnquiryGuide />
        <div className="name-fields"><label>First Name<input name="firstName" autoComplete="given-name" required maxLength={100} /></label><label>Last Name<input name="lastName" autoComplete="family-name" required maxLength={100} /></label></div>
        <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label><label>Message<textarea name="message" rows={6} required maxLength={4800} /></label>
        <button type="submit" className="button-gold" disabled={busy}>{busy ? 'Saving...' : 'Save Test Enquiry'}<ArrowRight size={20} aria-hidden="true" /></button><p ref={statusRef} tabIndex={-1} role="status" className={'form-status ' + (failed ? 'error' : '')}>{status}</p>
      </form>
    </div>
  </div>;
}

function Projects() {
  return <><div className="container projects-page"><p className="eyebrow">Design / Community / Stewardship</p><h1 className="rule-heading">Our Work</h1><p className="page-intro">Explore the places, people, and practices behind our ecological approach.</p></div><FieldGallery /><ConversationBanner /></>;
}

function Policy({ policy }) {
  function resourceLink(resource) {
    return <p className="policy-resource">To learn more about this, check out the article <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}<span className="sr-only"> (opens in a new tab)</span></a>.</p>;
  }
  return <div className="container policy-page">
    <h1 className="rule-heading">{policy.title}</h1>
    <p className="preview-notice policy-notice">Content carried over from the existing website. Its template wording and unfilled fields have been preserved.</p>
    <div className="policy-layout">
      <aside className="policy-sidebar">
        <nav className="policy-nav" aria-label={policy.title + ' sections'}>
          <h2>On This Page</h2>
          <ul>{policy.sections.map(section => <li key={section.id}><a href={'#' + section.id}>{section.title}</a></li>)}</ul>
        </nav>
        <div className="policy-help"><h2>Need to Talk?</h2><p>Get in touch with the Synrgy Solutions team.</p><Link className="support-link" to="/contact-us">Contact Us <ArrowRight size={19} aria-hidden="true" /></Link></div>
      </aside>
      <article className="policy-content" aria-label={policy.title}>
        {policy.introduction && <div className="policy-introduction">{policy.introduction.map(paragraph => <p key={paragraph}>{paragraph}</p>)}{policy.resource && resourceLink(policy.resource)}</div>}
        {policy.sections.map(section => <section className="policy-section" key={section.id} aria-labelledby={section.id}>
          <h2 id={section.id} tabIndex={-1}>{section.title}</h2>
          {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
          {section.resource && resourceLink(section.resource)}
        </section>)}
        <Link className="button-gold" to="/home">Back to Home <ArrowRight size={20} aria-hidden="true" /></Link>
      </article>
    </div>
  </div>;
}

export default function App() {
  const location = useLocation();
  const mainRef = useRef(null);
  const previousRoute = useRef(location.pathname + location.hash);
  useEffect(() => {
    const titles = { '/': 'Home', '/home': 'Home', '/solutions': 'Solutions', '/the-crew': 'The Crew', '/contact-us': 'Contact Us', '/projects': 'Our Work', '/s-projects-side-by-side': 'Our Work', ...Object.fromEntries(policies.map(p => [p.path, p.title])) };
    document.title = (titles[location.pathname] || 'Page Not Found') + ' | Synrgy Solutions';
    const route = location.pathname + location.hash;
    if (previousRoute.current === route) return;
    previousRoute.current = route;
    mainRef.current?.focus({ preventScroll: true });
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  return <><a href="#main" className="skip-link">Skip to content</a><header className="site-header"><div className="brand-row"><Link to="/home" aria-label="Synrgy Solutions home"><img className="logo" src="/assets/logo.png" alt="Synrgy Solutions" /></Link><p>A Better Future Is Possible</p><div className="header-contact"><a href="mailto:contact@synrgy.eco" aria-label="Email Synrgy Solutions"><Mail aria-hidden="true" /></a><a href="tel:+14432979695" aria-label="Call Synrgy Solutions"><Phone aria-hidden="true" /></a></div></div><nav aria-label="Main navigation">{[['/home', 'Home'], ['/the-crew', 'The Crew'], ['/solutions', 'Solutions'], ['/contact-us', 'Contact Us']].map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}</nav></header><main id="main" ref={mainRef} tabIndex={-1}><Routes><Route path="/" element={<Home />} /><Route path="/home" element={<Home />} /><Route path="/solutions" element={<Solutions />} /><Route path="/the-crew" element={<Crew />} /><Route path="/contact-us" element={<Contact />} /><Route path="/projects" element={<Projects />} /><Route path="/s-projects-side-by-side" element={<Projects />} />{policies.map(policy => <Route key={policy.path} path={policy.path} element={<Policy policy={policy} />} />)}<Route path="*" element={<div className="container policy-page"><h1 className="rule-heading">Page Not Found</h1><Link className="button-gold" to="/home">Return Home</Link></div>} /></Routes></main><footer><div className="footer-actions"><Link to="/solutions">Solutions</Link><Link to="/contact-us">Get Support</Link></div><div className="footer-meta"><span>Synrgy Solutions</span><Link to="/projects">Our Work</Link>{policies.map(policy => <Link key={policy.path} to={policy.path}>{policy.title}</Link>)}<span className="local-badge">Personal local preview</span></div></footer></>;
}
