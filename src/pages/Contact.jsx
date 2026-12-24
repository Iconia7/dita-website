import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ErrorText, Field, Hero, HeroText, Ring } from '../components/ui';
import useLive from '../hooks/useLive';
import usePage from '../hooks/usePage';
import { getSite, sendMessage } from '../lib/api';
import { CONTACT } from '../lib/site';

const TOPICS = [['general', 'General inquiry'], ['membership', 'Membership'], ['partnership', 'Partnership'], ['events', 'Event registration']];

const Detail = ({ icon: Icon, label, value, href, note }) => (
  <div className="flex gap-4 border-white/10 py-5 [&:not(:last-child)]:border-b">
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-gold"><Icon size={20} aria-hidden="true" /></span>
    <div className="min-w-0">
      <p className="text-sm text-white/75">{label}</p>
      <p className="break-words font-bold">{href ? <a href={href} className="hover:underline">{value}</a> : value}</p>
      {note && <p className="text-sm text-white/75">{note}</p>}
    </div>
  </div>
);

export default function Contact() {
  usePage('Contact', 'Ask DITA about membership, partnerships or events, or visit us at the Athi River Campus of Daystar University.');
  const { data: site } = useLive(getSite);
  const [params] = useSearchParams();
  const [state, setState] = useState({ status: 'form' });
  const { status, error, fields = {} } = state;
  const contact = site?.contact || CONTACT;
  const asked = params.get('topic');
  const topic = TOPICS.some(([key]) => key === asked) ? asked : 'general';

  const submit = async (e) => {
    e.preventDefault();
    const { first_name: first, last_name: last, ...rest } = Object.fromEntries(new FormData(e.currentTarget));
    setState({ status: 'sending' });
    try {
      await sendMessage({ ...rest, name: `${first.trim()} ${last.trim()}` });
      setState({ status: 'done' });
    } catch (err) {
      const refused = err.status === 400 && err.data && !err.data.error ? err.data : {};
      setState({ status: 'form', fields: refused, error: Object.keys(refused).length ? 'Check the details marked below.' : err.message });
    }
  };

  return (
    <>
      <Hero eyebrow="Get in touch" title="Let's start a" accent="conversation.">
        <HeroText>Questions about membership, partnerships or events? We would love to hear from you.</HeroText>
      </Hero>
      <div className="wrap-body grid items-start gap-6 py-10 sm:py-16 lg:grid-cols-[1fr_1.9fr]">
        <section className="relative overflow-hidden rounded-card bg-navy p-6 text-white sm:p-7">
          <Ring className="-right-10 -top-12 h-32 w-32 border-[20px]" />
          <h2 className="relative text-2xl !tracking-tight">Contact information</h2>
          <div className="mt-3">
            <Detail icon={Mail} label="Email" value={contact.email} href={`mailto:${contact.email}`} note="Replies within 24 hours" />
            {contact.phone && <Detail icon={Phone} label="Phone" value={contact.phone} href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} note={contact.phone_hours} />}
            <Detail icon={MapPin} label="Office" value={contact.office} note="Daystar University" />
          </div>
        </section>
        <section className="card p-6 sm:p-9">
          {status === 'done' ? (
            <div role="status" className="py-10 text-center">
              <CheckCircle2 size={60} className="mx-auto text-green-ink" aria-hidden="true" />
              <h2 className="mt-5 text-3xl">Message sent.</h2>
              <p className="mt-2 text-sub">Thank you. The team will reply by email.</p>
              <button type="button" onClick={() => setState({ status: 'form' })} className="btn-soft mt-7">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div><h2 className="text-3xl">Send a message</h2><p className="mt-1.5 text-sub">Fill in the form and the team will get back to you.</p></div>
              <ErrorText>{error}</ErrorText>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="First name" name="first_name" autoComplete="given-name" required maxLength={70} error={fields.name?.[0]} />
                <Field label="Last name" name="last_name" autoComplete="family-name" required maxLength={70} />
                <Field label="Student or work email" name="email" type="email" autoComplete="email" required error={fields.email?.[0]} />
                <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" maxLength={25} error={fields.phone?.[0]} />
              </div>
              <fieldset>
                <legend className="text-sm font-semibold">What&apos;s it about?</legend>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {TOPICS.map(([key, label]) => (
                    <label key={key} className="cursor-pointer rounded-full bg-page px-4 py-2.5 text-sm font-semibold transition has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
                      <input type="radio" name="topic" value={key} defaultChecked={key === topic} className="sr-only" />{label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Message" as="textarea" name="message" rows={6} required maxLength={4000} placeholder="How can we help?" error={fields.message?.[0]} />
              <button type="submit" disabled={status === 'sending'} className="btn-navy w-full sm:w-auto">{status === 'sending' ? 'Sending…' : <>Send message<Send size={17} aria-hidden="true" /></>}</button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
