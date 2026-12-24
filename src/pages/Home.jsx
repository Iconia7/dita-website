import { ArrowRight, CalendarDays, Check, ClipboardList, CreditCard, Folder, Gamepad2, ListChecks, MapPin, ScanLine, Smartphone, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import wordmark from '../assets/wordmark.png';
import { EventGrid } from '../components/events';
import { ButtonLink, Heading, Hero, HeroText, Ring } from '../components/ui';
import useEvents from '../hooks/useEvents';
import useLive from '../hooks/useLive';
import usePage from '../hooks/usePage';
import { getAnnouncements, getSite } from '../lib/api';
import { longDate, shortDate } from '../lib/dates';
import { liveStats, PLAY_STORE } from '../lib/site';
import { labelOf, TINTS, tintOf } from '../lib/tints';

const FEATURES = [
  {
    eyebrow: 'For students', title: 'Accelerate your tech career while on campus.',
    text: 'Join a community of passionate developers and designers. We bridge the gap between classroom theory and industry reality.',
    points: ['Coding bootcamps in Flutter, React and Python.', 'Senior student mentors for project guidance.', 'Hackathons with real-world prizes.'],
    image: '/images/coding.jpg', alt: 'A developer working at a desk with three screens of code', to: '/services',
  },
  {
    eyebrow: 'For partners and sponsors', title: 'Connect with the next generation of tech talent.',
    text: 'We partner with tech companies to give students internships, talks and real exposure.',
    points: ['Host workshops and tech talks at Daystar.', 'Recruit talent straight from our project showcases.', 'Sponsor hackathons and build your brand on campus.'],
    image: '/images/handshake.jpg', alt: 'Two people in suits shaking hands', to: '/contact?topic=partnership',
  },
];

const APP_TILES = [
  ['Exams', ClipboardList, 'blue'], ['Classes', CalendarDays, 'green'], ['Planner', ListChecks, 'purple'], ['Pay fees', CreditCard, 'yellow'],
  ['Check in', ScanLine, 'red'], ['Resources', Folder, 'blue'], ['Groups', UsersRound, 'green'], ['Arcade', Gamepad2, 'purple'],
];

/** The ticket for the next event. */
const NextEvent = ({ event, onRegister }) => (
  <div className="relative rounded-3xl bg-white p-5 text-ink shadow-2xl">
    <div className="flex items-center justify-between gap-3">
      <p className="eyebrow">Next event</p>
      <span className={`rounded-lg px-2.5 py-1 text-[13px] font-semibold ${tintOf(event)}`}>{labelOf(event)}</span>
    </div>
    <h2 className="mt-3 break-words text-2xl leading-tight">{event.title}</h2>
    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-sub">
      <span className="flex items-center gap-2"><CalendarDays size={17} aria-hidden="true" />{shortDate(event.date)}</span>
      <span className="flex items-center gap-2"><MapPin size={17} aria-hidden="true" />{event.venue}</span>
    </p>
    <div aria-hidden="true" className="relative my-4 border-t-2 border-dashed border-line">
      <span className="absolute -left-8 -top-[11px] h-5 w-5 rounded-full bg-navy" /><span className="absolute -right-8 -top-[11px] h-5 w-5 rounded-full bg-navy" />
    </div>
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-sub">{event.going_count > 0 ? `${event.going_count} ${event.going_count === 1 ? 'student' : 'students'} going` : 'Be the first to join'}</p>
      <button type="button" onClick={() => onRegister(event)} className="flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-navy hover:underline">
        Save my spot<ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  </div>
);

const Feature = ({ eyebrow, title, text, points, image, alt, to, flip }) => (
  <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
    <div className={`card relative overflow-hidden ${flip ? '' : 'lg:order-2'}`}>
      <img src={image} alt={alt} loading="lazy" className="mx-auto max-h-[460px] w-full object-contain" />
      <Ring className={`-bottom-16 h-44 w-44 border-[26px] opacity-90 ${flip ? '-left-16' : '-right-12'}`} />
    </div>
    <div>
      <Heading eyebrow={eyebrow} title={title}>{text}</Heading>
      <ul className="mt-6 space-y-4">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3.5">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-green-tint text-green-ink"><Check size={14} strokeWidth={3} aria-hidden="true" /></span>{point}
          </li>
        ))}
      </ul>
      <ButtonLink to={to} className="btn-navy mt-8 w-full sm:w-auto">Learn more</ButtonLink>
    </div>
  </div>
);

/** A drawing of the app's home, with the latest real announcement in it. */
const Phone = ({ announcement }) => (
  <div aria-hidden="true" className="relative mx-auto mt-4 hidden h-[430px] w-[310px] overflow-hidden rounded-t-[44px] border-[10px] border-b-0 border-[#0B1220] bg-page text-ink lg:block">
    <div className="bg-navy px-5 pb-16 pt-6 text-white">
      <img src={wordmark} alt="" className="h-4" />
      <p className="mt-5 text-xs text-white/70">{longDate(new Date())}</p>
      <p className="mt-1 font-display text-[22px] font-extrabold leading-tight">Everything for campus, <span className="text-gold">in one app.</span></p>
    </div>
    {announcement && (
      <div className="relative -mt-11 mx-4 rounded-2xl bg-white p-4 shadow-lg">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">Announcement · {shortDate(announcement.date_posted)}</p>
        <p className="mt-1 truncate font-display text-base font-bold">{announcement.title}</p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-sub">{announcement.message}</p>
      </div>
    )}
    <div className="grid grid-cols-4 gap-x-2 gap-y-3 p-4">
      {APP_TILES.map(([name, Icon, tint]) => (
        <span key={name} className="grid justify-items-center gap-1.5 text-[10px] font-semibold">
          <span className={`grid h-11 w-11 place-items-center rounded-2xl ${TINTS[tint]}`}><Icon size={18} /></span>{name}
        </span>
      ))}
    </div>
  </div>
);

export default function Home() {
  usePage('', 'The community for developers, designers and tech leaders at Daystar University. Workshops, hackathons, mentorship and the official DITA app.');
  const { upcoming, error, refresh, register, modal } = useEvents();
  const { data: site } = useLive(getSite);
  const { data: announcements } = useLive(getAnnouncements);
  const stats = liveStats(site?.stats).slice(0, 2);

  return (
    <>
      <Hero
        eyebrow="Daystar Information Technology Association" title="Innovate. Transform." accent="Lead."
        aside={(upcoming?.length > 0 || stats.length > 0) && (
          <div className="space-y-4">
            {upcoming?.length > 0 && <div className="hidden lg:block"><NextEvent event={upcoming[0]} onRegister={register} /></div>}
            {stats.length > 0 && (
              <dl className="grid auto-cols-fr grid-flow-col gap-3">
                {stats.map(({ value, label }, i) => (
                  <div key={label} className="flex flex-col-reverse justify-end rounded-3xl bg-[#1B4875] p-4 sm:p-5">
                    <dt className="text-sm text-white/80">{label}</dt>
                    <dd className={`font-display text-3xl font-extrabold ${i === 0 ? 'text-gold' : ''}`}>{value.toLocaleString('en')}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      >
        <HeroText>The community for developers, designers and tech leaders at Daystar University. Learn by building, meet the industry and ship real projects.</HeroText>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={PLAY_STORE} className="btn-gold">Become a member</ButtonLink>
          <Link to="/events" className="btn-glass">View events</Link>
        </div>
      </Hero>

      <section className="wrap-body space-y-16 py-12 sm:py-20 lg:space-y-24">
        {FEATURES.map((feature, i) => <Feature key={feature.title} {...feature} flip={i % 2 === 1} />)}
      </section>

      <section className="bg-white py-12 sm:py-20">
        <div className="wrap-body">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <Heading eyebrow="What's on" title="Upcoming activities" />
            <ButtonLink to="/events" className="btn border-2 border-navy text-navy hover:bg-page">Full calendar</ButtonLink>
          </div>
          <div className="[&_.card]:bg-page sm:[&_article]:bg-white sm:[&_article]:ring-1 sm:[&_article]:ring-line">
            <EventGrid events={upcoming?.slice(0, 3)} error={error} onRetry={refresh} onRegister={register} />
          </div>
        </div>
      </section>

      <section className="wrap-body py-12 sm:py-20">
        <div className="relative overflow-hidden rounded-[32px] bg-navy text-white">
          <Ring className="-right-12 -top-16 h-40 w-40 border-[24px] lg:-right-28 lg:top-auto lg:bottom-0 lg:h-80 lg:w-80 lg:border-[48px]" />
          <div className="relative grid items-center gap-6 px-6 py-9 sm:px-12 lg:grid-cols-2 lg:py-0">
            <div className="lg:py-16">
              <p className="eyebrow !text-gold">Official mobile app</p>
              <h2 className="mt-3 max-w-[90%] text-3xl leading-[1.05] sm:text-[44px]">Your campus, in your pocket.</h2>
              <p className="mt-5 max-w-md leading-relaxed text-white/80 sm:text-[17px]">Register as a member, carry your digital membership card, sync your timetable and get notified about every hackathon.</p>
              <ButtonLink href={PLAY_STORE} icon={Smartphone} className="btn-gold mt-7 w-full sm:w-auto">Get it on Google Play</ButtonLink>
            </div>
            <Phone announcement={announcements?.[0]} />
          </div>
        </div>
      </section>
      {modal}
    </>
  );
}
