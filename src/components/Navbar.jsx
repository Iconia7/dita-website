import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import wordmark from '../assets/wordmark.png';
import { PLAY_STORE } from '../lib/site';

const LINKS = [
  ['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Events', '/events'],
  ['Leadership', '/leadership'], ['Elections', '/elections'], ['Contact', '/contact'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-navy text-white" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap flex h-[72px] items-center gap-4 lg:h-[76px]">
        <Link to="/" aria-label="DITA home" onClick={() => setOpen(false)}><img src={wordmark} alt="DITA" width="75" height="22" /></Link>
        <nav aria-label="Main" className="ml-6 hidden gap-6 lg:flex">
          {LINKS.map(([name, path]) => (
            <NavLink
              key={path} to={path} end={path === '/'}
              className={({ isActive }) => `border-b-[3px] py-2 text-[15px] transition ${isActive ? 'border-gold font-bold text-white' : 'border-transparent text-white/80 hover:text-white'}`}
            >
              {name}
            </NavLink>
          ))}
        </nav>
        <a href={PLAY_STORE} target="_blank" rel="noopener noreferrer" className="btn-gold ml-auto !min-h-[44px] !px-5 !py-2">
          Join<span className="-ml-2 hidden sm:inline">DITA</span>
        </a>
        <button
          type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 lg:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/10 bg-navy px-5 pb-6 pt-2 shadow-2xl lg:hidden">
          {LINKS.map(([name, path]) => (
            <NavLink
              key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}
              className={({ isActive }) => `block border-b border-white/10 py-4 text-lg ${isActive ? 'font-bold text-gold' : 'text-white'}`}
            >
              {name}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
