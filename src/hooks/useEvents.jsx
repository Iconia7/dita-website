import { useState } from 'react';
import { RegistrationModal } from '../components/events';
import { getEvents, getSite } from '../lib/api';
import { splitEvents } from '../lib/dates';
import useLive from './useLive';

// Past events with a page of their own on this site
const WITH_PAGES = [{
  id: 'hack-fest-26', title: "DITA Hack Fest '26", venue: 'Athi River Campus', page: '/events/hack-fest-26',
  date: '2026-10-16T08:30:00+03:00', end_date: '2026-10-17T14:00:00+03:00',
}];

/** The live events, split by date, and the registration window for them. */
export default function useEvents() {
  const { data, error, refresh } = useLive(getEvents);
  const { data: site } = useLive(getSite);
  const [selected, setSelected] = useState(null);
  const [now] = useState(() => Date.now());
  const { upcoming, past } = data ? splitEvents([...data, ...WITH_PAGES], now) : {};
  const modal = selected && (
    <RegistrationModal key={selected.id} event={selected} sendsEmails={site?.sends_emails} onClose={() => setSelected(null)} onRegistered={refresh} />
  );
  return { upcoming, past, error, refresh, register: setSelected, modal };
}
