import { useState } from 'react';
import { RegistrationModal } from '../components/events';
import { getEvents, getSite } from '../lib/api';
import { splitEvents } from '../lib/dates';
import useLive from './useLive';

/** The live events, split by date, and the registration window for them. */
export default function useEvents() {
  const { data, error, refresh } = useLive(getEvents);
  const { data: site } = useLive(getSite);
  const [selected, setSelected] = useState(null);
  const [now] = useState(() => Date.now());
  const { upcoming, past } = data ? splitEvents(data, now) : {};
  const modal = selected && (
    <RegistrationModal key={selected.id} event={selected} sendsEmails={site?.sends_emails} onClose={() => setSelected(null)} onRegistered={refresh} />
  );
  return { upcoming, past, error, refresh, register: setSelected, modal };
}
