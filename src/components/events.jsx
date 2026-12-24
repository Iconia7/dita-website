import { useEffect, useRef, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, MapPin, X } from 'lucide-react';
import { registerForEvent } from '../lib/api';
import { dayOf, longDate, monthOf, timeRange } from '../lib/dates';
import { PLAY_STORE } from '../lib/site';
import { labelOf, tintOf } from '../lib/tints';
import { ErrorText, Field, Notice, Skeleton } from './ui';

const DateTile = ({ date, className = '' }) => (
  <span className={`grid h-[68px] w-16 shrink-0 place-content-center rounded-2xl text-center leading-none ${className}`}>
    <span className="text-xs font-bold uppercase text-month">{monthOf(date)}</span>
    <span className="mt-1 font-display text-[26px] font-extrabold text-ink">{dayOf(date)}</span>
  </span>
);

function EventCard({ event, onRegister }) {
  const register = <button type="button" onClick={() => onRegister(event)} aria-label={`Register for ${event.title}`} className="btn-navy !min-h-[44px] !px-5 !py-2">Register</button>;
  return (
    <article className="card flex gap-4 p-4 sm:block sm:overflow-hidden sm:p-0">
      <DateTile date={event.date} className={`sm:hidden ${tintOf(event)}`} />
      <div className={`relative hidden h-[150px] overflow-hidden sm:block ${tintOf(event)}`}>
        {event.image
          ? <img src={event.image} alt="" loading="lazy" className="h-full w-full object-cover" />
          : <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-36 w-36 rounded-full border-[18px] border-current opacity-20" />}
        <DateTile date={event.date} className="absolute left-4 top-4 bg-white" />
        <span className={`absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold ${tintOf(event).split(' ')[1]}`}>{labelOf(event)}</span>
      </div>
      <div className="min-w-0 flex-1 sm:flex sm:min-h-[190px] sm:flex-col sm:p-5">
        <p className={`text-xs font-bold uppercase tracking-wide sm:hidden ${tintOf(event).split(' ')[1]}`}>{labelOf(event)}</p>
        <h3 className="mt-0.5 break-words text-lg leading-snug sm:mt-0 sm:text-xl">{event.title}</h3>
        <p className="mt-2 flex gap-2 text-[15px] text-sub"><Clock size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{timeRange(event.date, event.end_date)}</p>
        <p className="mt-1.5 flex gap-2 text-[15px] text-sub"><MapPin size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{event.venue}</p>
        <div className="mt-4 flex items-center justify-between gap-3 sm:mt-auto sm:pt-4">
          <span className="text-sm font-bold text-gold-dark">+20 points</span>
          {register}
        </div>
      </div>
    </article>
  );
}

/** Upcoming events, or what to say when there are none. events is undefined while loading. */
export function EventGrid({ events, error, onRetry, onRegister }) {
  if (error && !events) {
    return (
      <Notice icon={CalendarDays} title="We couldn't load the events" action={<button type="button" onClick={onRetry} className="btn-navy">Try again</button>}>
        {error.message}
      </Notice>
    );
  }
  if (!events) {
    return <div role="status" aria-label="Loading events" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-40 sm:h-[340px]" />)}</div>;
  }
  if (!events.length) {
    return (
      <Notice
        icon={CalendarDays} title="Nothing on the calendar right now"
        action={<a href={PLAY_STORE} target="_blank" rel="noopener noreferrer" className="btn-navy">Get the app</a>}
      >
        New events are announced in the DITA app first. Turn on its notifications so you don&apos;t miss the next one.
      </Notice>
    );
  }
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map((e) => <EventCard key={e.id} event={e} onRegister={onRegister} />)}</div>;
}

const FIELDS = [
  { name: 'full_name', label: 'Full name', autoComplete: 'name', maxLength: 150, wide: true },
  { name: 'email', label: 'Student email', type: 'email', autoComplete: 'email', placeholder: 'name@daystar.ac.ke', wide: true },
  { name: 'student_id', label: 'Student ID', placeholder: '22-1234', maxLength: 20 },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', placeholder: '07…', maxLength: 25 },
];

/** Saves a spot. Render it with a key per event, so each one starts empty. */
export function RegistrationModal({ event, sendsEmails, onClose, onRegistered }) {
  const dialog = useRef(null);
  const [state, setState] = useState({ status: 'form' });
  const { status, error, fields = {}, result } = state;

  useEffect(() => { dialog.current.showModal(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const details = Object.fromEntries(new FormData(e.currentTarget));
    setState({ status: 'sending' });
    try {
      setState({ status: 'done', result: await registerForEvent(event.id, details) });
      onRegistered();
    } catch (err) {
      // The server names the fields it refused
      const refused = err.status === 400 && err.data && !err.data.error ? err.data : {};
      setState({ status: 'form', fields: refused, error: Object.keys(refused).length ? 'Check the details marked below.' : err.message });
    }
  };

  return (
    <dialog
      ref={dialog} onClose={onClose} onMouseDown={(e) => e.target === dialog.current && dialog.current.close()} aria-labelledby="registration-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[540px] overflow-y-auto rounded-card p-0 text-ink"
    >
      <div className={`flex items-start gap-4 p-5 sm:p-6 ${tintOf(event)}`}>
        <DateTile date={event.date} className="bg-white" />
        <div className="min-w-0 flex-1 pt-1">
          <p className="text-xs font-bold uppercase tracking-wide">{labelOf(event)} · {timeRange(event.date, event.end_date)}</p>
          <h2 id="registration-title" className="mt-1 break-words text-xl leading-snug !tracking-tight text-ink sm:text-[22px]">{event.title}</h2>
        </div>
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink"><X size={20} /></button>
      </div>
      {status === 'done' ? (
        <div className="p-7 text-center" role="status">
          <CheckCircle2 size={56} className="mx-auto text-green-ink" aria-hidden="true" />
          <h3 className="mt-4 text-2xl">{result.already_registered ? 'You already have a spot.' : 'Your spot is saved.'}</h3>
          <p className="mt-2 leading-relaxed text-sub">
            {longDate(event.date)}, {event.venue}.{result.email_sent && ' We emailed you a confirmation.'} Check in with the DITA app when you arrive to earn 20 points.
          </p>
          <button type="button" onClick={() => dialog.current.close()} className="btn-navy mt-6 w-full">Done</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5 p-5 sm:p-6">
          {event.description && <p className="line-clamp-4 whitespace-pre-line text-[15px] leading-relaxed text-sub">{event.description}</p>}
          <ErrorText>{error}</ErrorText>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ wide, ...field }) => (
              <div key={field.name} className={wide ? 'sm:col-span-2' : ''}><Field required error={fields[field.name]?.[0]} {...field} /></div>
            ))}
          </div>
          {sendsEmails && <p className="text-sm text-sub">We&apos;ll email you a confirmation and a reminder the day before.</p>}
          <div className="grid grid-cols-[1fr_2fr] gap-3">
            <button type="button" onClick={() => dialog.current.close()} className="btn-soft !px-3">Cancel</button>
            <button type="submit" disabled={status === 'sending'} className="btn-navy">{status === 'sending' ? 'Saving…' : 'Save my spot'}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
