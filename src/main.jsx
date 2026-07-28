import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownRight, AtSign, ChevronLeft, ChevronRight, ExternalLink, Menu, X } from 'lucide-react';
import './styles.css';

const asset = (name) => `/assets/${name}`;
const images = {
  hero: asset('ada473_9bd33dc6676145019a55e8706ac38cc7~mv2.jpeg'),
  room: asset('ada473_426e6fa3f0f345cfb2658e773e504c52~mv2.jpeg'),
  banner: asset('ada473_e34122f3133b48408b5109bffd896aa9f000.jpg'),
  stamp: asset('ada473_bf9916a741d2466789681f4148b373aa~mv2.png'),
  food: ['instagram-1.jpg', 'instagram-2.jpg', 'instagram-3.jpg'].map(asset)
};
const menu = [
  ['Burgers', 'Classic Cheese Burger', 'Smashed beef patties, burger sauce, relish and onions', '19.50'],
  ['Burgers', 'Brisket Burger', '12hrs braised beef, garlic mayo, pickled onions, beef dripping gravy', '19.50'],
  ['Burgers', 'Hot Honey Chicken Burger', 'Habanero mayo, iceberg lettuce, pickles', '18.50'],
  ['Burgers', 'Crispy Fish Burger', 'Panko crusted fish, tartare sauce, baby gem lettuce', '18.50'],
  ['Burgers', 'Veggie Burger', 'Cheese, onion jam, mayo, crispy onions', '16.50'],
  ['Burgers', 'Buffalo Cauliflower', 'Blue cheese mayo, buffalo sauce', '16.50'],
  ['Wood Fired Pizza', 'Margherita', 'Macroom mozzarella, fresh basil, parmesan', '15.50'],
  ['Wood Fired Pizza', 'Pepperoni Royale', 'Macroom mozzarella, pepperoni, parmesan', '17.00'],
  ['Wood Fired Pizza', 'The Irish Italian', 'Macroom mozzarella, parmesan, parma ham, sun dried tomato pesto, rocket, balsamic glaze', '17.00']
];
const timeOptions = Array.from({ length: 16 }, (_, index) => {
  const totalMinutes = 16 * 60 + index * 15;
  const hour = Math.floor(totalMinutes / 60);
  const minute = String(totalMinutes % 60).padStart(2, '0');
  return { value: `${hour}:${minute}`, label: `${hour > 12 ? hour - 12 : hour}:${minute}pm` };
});

function GlobalPointerField() {
  const fieldRef = React.useRef(null);
  useEffect(() => {
    const field = fieldRef.current;
    let frame;
    const current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { ...current };
    const toneFor = element => {
      if (element?.closest('.menu-section')) return 'ink';
      if (element?.closest('.quote')) return 'cream';
      if (element?.closest('.intro, .gallery-section')) return 'red';
      return 'lime';
    };
    const move = event => { target.x = event.clientX; target.y = event.clientY; field.dataset.tone = toneFor(document.elementFromPoint(event.clientX, event.clientY)); field.classList.add('is-active'); };
    const leave = () => field.classList.remove('is-active');
    const tick = () => { current.x += (target.x - current.x) * 0.13; current.y += (target.y - current.y) * 0.13; field.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`; frame = requestAnimationFrame(tick); };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('mouseleave', leave);
    frame = requestAnimationFrame(tick);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('mouseleave', leave); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={fieldRef} className="pointer-field" aria-hidden="true"><span/></div>;
}

function ReservationFlow({ onClose }) {
  const [step, setStep] = useState(0);
  const [booking, setBooking] = useState({ area: 'Indoor Dining', table: '1', date: new Date().toISOString().slice(0, 10), time: '17:15', guests: '4', firstName: '', lastName: '', email: '', phone: '', requests: '' });
  const setValue = (key, value) => setBooking(current => ({ ...current, [key]: value }));
  const tablepathUrl = `https://hamlets.tablepath.com/reservations/book/3021/${booking.date}/${booking.time.replace(':', '')}/${booking.guests}`;
  const formattedDate = new Intl.DateTimeFormat('en-IE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${booking.date}T12:00:00`));
  const selectedTime = timeOptions.find(option => option.value === booking.time)?.label;

  useEffect(() => { const previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = previousOverflow; }; }, []);

  return <div className="reservation-modal" role="dialog" aria-modal="true" aria-label="Table reservation"><button className="booking-close" onClick={onClose} aria-label="Close reservations"><X size={24}/></button><section className="reservation-section section-pad">
    <div className="reservation-intro"><p className="section-label">RESERVATIONS</p><h2>Make it<br/><i>yours.</i></h2><p>Choose your dining preference, table request and time before completing your booking.</p></div>
    <div className="booking-shell">
      <div className="booking-steps"><span className={step === 0 ? 'active' : ''}>01 / Table</span><span className={step === 1 ? 'active' : ''}>02 / Details</span><span className={step === 2 ? 'active' : ''}>03 / Confirm</span></div>
      <div className="booking-page" key={step}>{step === 0 && <form className="booking-form" onSubmit={event => { event.preventDefault(); setStep(1); }}>
        <fieldset><legend>Dining area</legend><div className="booking-choice-row">{['Indoor Dining', 'Outdoor Dining'].map(area => <label className={booking.area === area ? 'choice active' : 'choice'} key={area}><input type="radio" name="area" value={area} checked={booking.area === area} onChange={() => setValue('area', area)} />{area}</label>)}</div></fieldset>
        <fieldset><legend>Table preference</legend><div className="table-picker">{['1','2','3','4','5','6'].map(table => <button type="button" className={booking.table === table ? 'selected' : ''} onClick={() => setValue('table', table)} key={table}>Table {table}</button>)}</div><small>Your table preference will be reviewed with your booking request.</small></fieldset>
        <div className="booking-field-grid"><label>Date<input type="date" value={booking.date} min={new Date().toISOString().slice(0, 10)} onChange={event => setValue('date', event.target.value)} required /></label><label>Guests<select value={booking.guests} onChange={event => setValue('guests', event.target.value)}>{[1,2,3,4,5,6,7,8].map(number => <option value={number} key={number}>{number} guest{number > 1 ? 's' : ''}</option>)}</select></label></div>
        <fieldset><legend>Select time</legend><div className="time-picker">{timeOptions.map(option => <button type="button" className={booking.time === option.value ? 'selected' : ''} onClick={() => setValue('time', option.value)} key={option.value}>{option.label}</button>)}</div></fieldset>
        <button className="booking-next" type="submit">Continue to details <ChevronRight size={19}/></button>
      </form>}
      {step === 1 && <form className="booking-form" onSubmit={event => { event.preventDefault(); setStep(2); }}>
        <div className="booking-summary"><span>{booking.area} / Table {booking.table} preference</span><b>{formattedDate} / {selectedTime} / {booking.guests} guests</b></div>
        <div className="booking-field-grid"><label>First name<input value={booking.firstName} onChange={event => setValue('firstName', event.target.value)} required /></label><label>Last name<input value={booking.lastName} onChange={event => setValue('lastName', event.target.value)} required /></label><label>Email address<input type="email" value={booking.email} onChange={event => setValue('email', event.target.value)} required /></label><label>Mobile number<input type="tel" value={booking.phone} onChange={event => setValue('phone', event.target.value)} required /></label></div>
        <label>Special requirements<textarea value={booking.requests} onChange={event => setValue('requests', event.target.value)} rows="3" /></label>
        <div className="booking-actions"><button type="button" className="booking-back" onClick={() => setStep(0)}><ChevronLeft size={18}/> Back</button><button className="booking-next" type="submit">Review booking <ChevronRight size={19}/></button></div>
      </form>}
      {step === 2 && <div className="booking-confirm"><div className="booking-summary"><span>Booking request</span><b>{booking.area} / Table {booking.table} preference</b><b>{formattedDate}</b><b>{selectedTime} / {booking.guests} guests</b></div><p>Your booking is completed securely in Tablepath. The final page verifies availability and collects any required card details.</p><div className="booking-actions"><button type="button" className="booking-back" onClick={() => setStep(1)}><ChevronLeft size={18}/> Edit details</button><a className="booking-next" href={tablepathUrl} target="_blank" rel="noreferrer">Continue to secure booking <ExternalLink size={18}/></a></div></div>}</div>
    </div>
  </section></div>;
}

function App() {
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reservationOpen, setReservationOpen] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setLoading(false), 1150); return () => clearTimeout(timer); }, []);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting)), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [filter]);
  const visibleMenu = filter === 'All' ? menu : menu.filter(item => item[0] === filter);
  return <><div className={`preloader ${loading ? '' : 'is-ready'}`} aria-hidden="true"><div><b>HAMLETS</b><span>BAR & KITCHEN</span></div><i/></div><GlobalPointerField /><main>
    <nav className="nav">
      <a className="brand" href="#top"><span>HAMLETS</span><small>BAR & KITCHEN</small></a>
      <div className={`nav-links ${open ? 'open' : ''}`}><a href="#experience">The Vibe</a><a href="#menu">Food + Drinks</a><a href="#gallery">Gallery</a><button className="nav-reservations" onClick={() => { setReservationOpen(true); setOpen(false); }}>Reservations</button><a href="#visit">Find Us</a></div>
      <button className="book-link" onClick={() => setReservationOpen(true)}>Book a table <ArrowDownRight size={17}/></button>
      <button className="mobile-toggle" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </nav>

    <section id="top" className="hero">
      <img className="hero-image" src={images.hero} alt="Hamlets bar atmosphere" />
      <div className="grain"/>
      <div className="hero-copy">
        <p className="eyebrow">Hamlets of Kinsale / Official account</p>
        <h1><span>COME FOR</span><strong>THE ENERGY.</strong><span>STAY FOR</span><strong>THE STORIES.</strong></h1>
        <a className="circle-cta" href="#menu">Explore the menu <ArrowDownRight size={24}/></a>
      </div>
      <div className="hero-note">Official Instagram<br/>@hamletsbarandkitchen</div>
      <div className="scroll-cue"><span/> SCROLL TO ENTER</div>
    </section>

    <section id="experience" className="intro section-pad">
      <p className="section-label reveal">01 / THE MOOD</p>
      <div className="intro-grid"><h2 className="reveal">Hamlets of<br/><i>Kinsale.</i></h2><div className="intro-copy reveal"><p>Official opening information, food service updates and recent posts are shared on the Hamlets of Kinsale Instagram account.</p><a className="text-link" href="https://www.instagram.com/hamletsbarandkitchen" target="_blank" rel="noreferrer">View official updates <ChevronRight size={18}/></a></div></div>
      <div className="marquee"><div>FULL VOLUME <b>✦</b> GOOD TIMES <b>✦</b> FULL VOLUME <b>✦</b> GOOD TIMES <b>✦</b></div></div>
    </section>

    <section className="feature-band">
      <div className="feature-text reveal"><p className="section-label">02 / OFFICIAL UPDATE</p><h2>FOOD SERVED<br/>UNTIL 9PM<br/><i>DAILY.</i></h2><p>Published by Hamlets of Kinsale in a recent Instagram update.</p></div>
      <div className="feature-image reveal"><img src={asset('ada473_75500ac657c040e994e70e42cec7c4ff~mv2.png')} alt="Burger served at Hamlets of Kinsale"/><span className="spin-text">FOOD SERVED / UNTIL 9PM / DAILY / </span></div>
      <div className="moments reveal"><article><b>Official account</b><span>@hamletsbarandkitchen</span></article><article><b>Food service</b><span>Until 9PM daily</span></article><article><b>Opening times</b><span>Listed in the footer</span></article></div>
    </section>

    <section id="menu" className="menu-section section-pad">
      <div className="menu-heading reveal"><p className="section-label">03 / DINNER MENU</p><h2>Made for<br/><i>the table.</i></h2><p>Selected items and prices from the official Hamlets Dinner Menu.</p></div>
      <div className="tabs reveal">{['All','Burgers','Wood Fired Pizza'].map(tab => <button key={tab} className={filter===tab?'active':''} onClick={() => setFilter(tab)}>{tab}</button>)}</div>
      <div className="menu-grid">{visibleMenu.map(([type,name,desc,price], i) => <article className="menu-item reveal" key={name}><span>{String(i+1).padStart(2,'0')} / {type}</span><h3>{name}</h3><p>{desc}</p>{price && <b>EUR {price}</b>}</article>)}</div>
      <p className="menu-source reveal">Prices shown as listed on the Hamlets Dinner Menu.</p>
    </section>

    <section id="gallery" className="gallery-section"><div className="gallery-head section-pad"><p className="section-label reveal">04 / ON THE TABLE</p><h2 className="reveal">Pour. Plate.<br/><i>Repeat.</i></h2></div><div className="gallery-grid"><figure className="gallery-shot gallery-shot-main reveal"><img src={images.food[0]} alt="Hamlets food and drink"/><figcaption><span>01 / SERVE</span><b>For the<br/>table.</b></figcaption></figure><div className="gallery-note reveal"><span>HAMLETS KINSALE</span><p>Pour. Plate.<br/>Repeat.</p></div><figure className="gallery-shot gallery-shot-tall reveal"><img src={images.food[1]} alt="Hamlets drink"/><figcaption><span>02 / POUR</span></figcaption></figure><figure className="gallery-shot gallery-shot-wide reveal"><img src={images.food[2]} alt="Hamlets drink"/><figcaption><span>03 / SHARE</span></figcaption></figure></div></section>

    <footer id="visit" className="footer"><img className="footer-bg" src={images.banner} alt="Hamlets venue"/><div className="footer-content"><p className="section-label">05 / FIND THE NOISE</p><div className="footer-title-row"><h2>KINSALE<br/><i>IS CALLING.</i></h2><div className="footer-right"><div className="opening-hours"><b>Opening hours</b><span>Monday | 3pm - 11.30pm</span><span>Wednesday | 3pm - 11.30pm</span><span>Thursday | 3pm - 11.30pm</span><span>Friday | 3pm - 12.30am</span><span>Saturday | 12.30pm - 12.30am</span><span>Sunday | 12.30pm - 10.30pm</span></div><div className="social-actions"><a className="circle-cta light" href="https://www.instagram.com/hamletsbarandkitchen" target="_blank" rel="noreferrer"><AtSign size={21}/> Follow the night</a><a className="circle-cta light" href="https://www.facebook.com/hamletsbarandkitchen" target="_blank" rel="noreferrer"><ExternalLink size={20}/> Facebook</a></div></div></div><div className="footer-details"><p>Hamlets Bar & Kitchen<br/>Kinsale, Co. Cork</p></div></div><div className="footer-bottom"><span>© Hamlets Bar & Kitchen</span><span>Designed for good times</span></div></footer>
  </main>{reservationOpen && <ReservationFlow onClose={() => setReservationOpen(false)} />}</>
}
createRoot(document.getElementById('root')).render(<App/>);
