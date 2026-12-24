import { Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import wordmark from '../assets/wordmark.png';
import useLive from '../hooks/useLive';
import { getSite } from '../lib/api';
import { CONTACT, E_LEARNING, EXAM_TIMETABLE, PLAY_STORE, STUDENT_PORTAL } from '../lib/site';

const linkStyle = 'text-[15px] text-white/80 transition hover:text-white';

const Column = ({ title, children, className = '' }) => (
  <div className={className}>
    <h2 className="font-sans text-xs font-bold uppercase !tracking-[0.12em]">{title}</h2>
    <ul className="mt-4 space-y-3">{children}</ul>
  </div>
);

const External = ({ href, children }) => (
  <li><a href={href} target="_blank" rel="noopener noreferrer" className={linkStyle}>{children}</a></li>
);

export default function Footer() {
  const { data: site } = useLive(getSite);
  const contact = site?.contact || CONTACT;
  return (
    <footer className="bg-footer text-white">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 pb-10 pt-14 lg:grid-cols-[2fr_1fr_1fr_1.1fr]">
        <div className="col-span-2 lg:col-span-1">
          <img src={wordmark} alt="DITA" width="84" height="25" />
          <p className="mt-5 max-w-[330px] text-[15px] leading-relaxed text-white/80">
            Empowering Daystar University students to innovate, collaborate and lead in technology.
          </p>
          <a href={PLAY_STORE} target="_blank" rel="noopener noreferrer" className="btn-glass mt-6 w-full !text-sm sm:w-auto">
            <Smartphone size={17} className="text-gold" aria-hidden="true" />Get the app on Google Play
          </a>
        </div>
        <Column title="Explore">
          {[['About us', '/about'], ['Services', '/services'], ['Events', '/events'], ['Leadership', '/leadership'], ['Elections', '/elections']].map(([name, path]) => (
            <li key={path}><Link to={path} className={linkStyle}>{name}</Link></li>
          ))}
        </Column>
        <Column title="Resources">
          <External href={STUDENT_PORTAL}>Student portal</External>
          <External href={E_LEARNING}>E-learning</External>
          {site?.links.past_projects && <External href={site.links.past_projects}>Past projects</External>}
          {site?.links.constitution && <External href={site.links.constitution}>Constitution</External>}
          <External href={EXAM_TIMETABLE}>Exam timetable</External>
        </Column>
        <Column title="Contact" className="col-span-2 lg:col-span-1">
          <li><a href={`mailto:${contact.email}`} className={linkStyle}>{contact.email}</a></li>
          <li className="text-[15px] leading-relaxed text-white/80">Athi River Campus</li>
          <li className="text-[15px] leading-relaxed text-white/80">School of Science, Engineering and Health</li>
        </Column>
      </div>
      <div className="wrap">
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-sm text-white/70 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Daystar Information Technology Association</p>
          <p className="flex gap-5">
            <Link to="/privacy" className="underline underline-offset-2 hover:text-white">Privacy policy</Link>
            <Link to="/terms" className="underline underline-offset-2 hover:text-white">Terms and conditions</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
