import { useState } from 'react';
import { ArrowRight, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EventGrid } from '../components/events';
import { Heading, Hero, HeroText, Notice } from '../components/ui';
import useEvents from '../hooks/useEvents';
import usePage from '../hooks/usePage';
import { dayOf, monthOf, yearOf } from '../lib/dates';

const LINK = 'flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-navy hover:underline';

const PastEvents = ({ events }) => (
  <ul className="card divide-y divide-line overflow-hidden">
    {events.map((event) => (
      <li key={event.id} className="flex items-center gap-5 px-5 py-4 sm:px-7">
        <span className="w-10 shrink-0 text-center leading-none">
          <span className="block text-xs font-bold uppercase text-sub">{monthOf(event.date)}</span>
          <span className="mt-1 block font-display text-2xl font-extrabold">{dayOf(event.date)}</span>
        </span>
        <span className="min-w-0 flex-1 break-words font-semibold">{event.title}<span className="block text-sm font-normal text-sub">{yearOf(event.date)} · {event.venue}</span></span>
        {event.page && (
          <Link to={event.page} aria-label={`About ${event.title}`} className={LINK}>
            <span className="hidden sm:inline">About the event</span><ArrowRight size={17} aria-hidden="true" />
          </Link>
        )}
        {event.recap_url && (
          <a href={event.recap_url} target="_blank" rel="noopener noreferrer" aria-label={`Photos and slides from ${event.title}`} className={LINK}>
            <span className="hidden sm:inline">Photos and slides</span><ArrowRight size={17} aria-hidden="true" />
          </a>
        )}
      </li>
    ))}
  </ul>
);

export default function Events() {
  usePage('Events', 'Upcoming DITA workshops, hackathons, tech talks and mixers at Daystar University. Save your spot online.');
  const [tab, setTab] = useState('upcoming');
  const { upcoming, past, error, refresh, register, modal } = useEvents();
  const tabs = [['upcoming', upcoming?.length ? `Upcoming · ${upcoming.length}` : 'Upcoming'], ['past', 'Past events']];
  return (
    <>
      <Hero eyebrow={`DITA calendar ${yearOf(new Date())}`} title="Where ideas" accent="come to life.">
        <HeroText>Workshops, hackathons and networking mixers that move your tech career forward. Every check-in earns you points in the app.</HeroText>
      </Hero>
      <div className="wrap-body space-y-14 py-10 sm:space-y-20 sm:py-16">
        <section>
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            {tab === 'upcoming' ? <Heading eyebrow="Upcoming" title="Book your spot" /> : <Heading eyebrow="Look back" title="Past events" />}
            <div role="group" aria-label="Which events to show" className="grid grid-cols-2 rounded-2xl bg-track p-1">
              {tabs.map(([key, label]) => (
                <button
                  key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}
                  className={`min-h-[44px] rounded-xl px-5 text-sm font-semibold transition ${tab === key ? 'bg-white text-ink' : 'text-sub hover:text-ink'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {tab === 'upcoming' || !past ? <EventGrid events={upcoming} error={error} onRetry={refresh} onRegister={register} /> : null}
          {tab === 'past' && past && (past.length
            ? <PastEvents events={past} />
            : <Notice icon={History} title="No past events yet">Events move here once they are over, with their photos and slides.</Notice>)}
        </section>
        {tab === 'upcoming' && past?.length > 0 && (
          <section>
            <Heading eyebrow="Look back" title="Recent events" />
            <div className="mt-7"><PastEvents events={past.slice(0, 3)} /></div>
          </section>
        )}
      </div>
      {modal}
    </>
  );
}
