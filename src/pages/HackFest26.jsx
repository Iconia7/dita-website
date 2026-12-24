import { CalendarDays, CloudSun, GraduationCap, HeartPulse, MapPin, Users, Wallet } from 'lucide-react';
import { ButtonLink, Heading, Hero, HeroText, IconTile } from '../components/ui';
import usePage from '../hooks/usePage';

const FACTS = [
  [CalendarDays, '16 – 17 October 2026', 'A 24-hour build'],
  [MapPin, 'Athi River Campus', 'Main Auditorium and ICT Labs'],
  [Users, 'Teams of 3 to 5', 'From every school, and guest institutions'],
];

const TRACKS = [
  ['Digital finance and micro-ledgers', Wallet, 'green', 'Micro-ledgers for businesses, M-Pesa integrations, stock reconciliation and tools for merchants.', 'Safaricom track'],
  ['Climate and agri-tech', CloudSun, 'yellow', 'Yield prediction, local weather advice, micro-insurance and digital supply chains.'],
  ['Health and well-being', HeartPulse, 'red', 'Private health intake, anonymous mental health support and community health portals.'],
  ['Open innovation and edtech', GraduationCap, 'purple', 'Campus automation, digital learning, open-source developer tools and research grants.'],
];

const SCHEDULE = [
  ['Friday 16 October', [
    ['8:30 AM', 'Check-in and welcome breakfast', 'Main Auditorium foyer'],
    ['10:00 AM', 'Opening ceremony, keynotes and track briefings', 'Main Auditorium'],
    ['11:30 AM', 'AI workflows and cloud setup', 'ICT Labs 1 and 2'],
    ['1:30 PM', 'The build begins', 'ICT Labs', true],
    ['7:00 PM', 'Dinner and mentor office hours', 'Catering Hall'],
  ]],
  ['Saturday 17 October', [
    ['12:00 AM', 'Midnight energy break', 'Overnight build hub'],
    ['8:30 AM', 'Code freeze and project submission', 'Online', true],
    ['9:00 AM', 'Live pitches and code reviews', 'Main Auditorium'],
    ['12:30 PM', 'Awards and closing', 'Main Auditorium'],
  ]],
];

const PARTNERS = [
  ['Hosts', ['Daystar University School of Science, Engineering and Health', 'Directorate of Research, Innovation, Commercialization and Entrepreneurship (DRICE)', 'DITA']],
  ['Tools and tracks', ['SpaceXAI', 'Safaricom', 'Amazon Web Services']],
  ['Supporting partners', ['Red Bull', 'Cyberpro', 'Moringa School']],
];

export default function HackFest26() {
  usePage("Hack Fest '26", "DITA Hack Fest '26: a 24-hour hackathon at Daystar University on 16 and 17 October 2026. See the challenge tracks, programme and partners.");
  return (
    <>
      <Hero
        eyebrow="Past event · October 2026" title="DITA Hack Fest" accent="’26."
        aside={(
          <ul className="grid gap-3">
            {FACTS.map(([Icon, title, text]) => (
              <li key={title} className="flex items-center gap-4 rounded-3xl bg-[#1B4875] p-4 lg:px-6">
                <Icon size={22} className="shrink-0 text-gold" aria-hidden="true" />
                <span className="font-semibold">{title}<span className="block text-sm font-normal text-white/80">{text}</span></span>
              </li>
            ))}
          </ul>
        )}
      >
        <HeroText>AI developer workflows for real-world impact. A 24-hour sprint for students of every discipline to build software for the problems around them.</HeroText>
        <ButtonLink to="/events" className="btn-gold mt-8 w-full sm:w-auto">See all events</ButtonLink>
      </Hero>
      <div className="wrap-body space-y-14 py-10 sm:space-y-20 sm:py-16">
        <section>
          <Heading eyebrow="The challenge" title="Four tracks to build for" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
            {TRACKS.map(([title, icon, tint, text, sponsor]) => (
              <div key={title} className="card flex gap-4 p-5 sm:gap-6 sm:p-7">
                <IconTile icon={icon} tint={tint} />
                <div className="min-w-0">
                  <h3 className="text-xl">{title}</h3>
                  <p className="mt-2 leading-relaxed text-sub">{text}</p>
                  {sponsor && <p className="mt-3 inline-block rounded-full bg-green-tint px-3 py-1.5 text-[13px] font-semibold text-green-ink">{sponsor}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
        <section>
          <Heading eyebrow="The programme" title="24 hours, start to finish" />
          <div className="mt-8 grid items-start gap-5 lg:grid-cols-2">
            {SCHEDULE.map(([day, items]) => (
              <div key={day} className="card p-5 sm:p-7">
                <h3 className="text-xl">{day}</h3>
                <ol className="mt-3 divide-y divide-line">
                  {items.map(([time, title, place, key]) => (
                    <li key={time} className="flex gap-4 py-4 last:pb-0">
                      <span className={`w-[76px] shrink-0 text-[15px] font-bold ${key ? 'text-gold-dark' : 'text-navy'}`}>{time}</span>
                      <span className="min-w-0 font-semibold leading-snug">{title}<span className="mt-0.5 block text-sm font-normal text-sub">{place}</span></span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
        <section>
          <Heading eyebrow="Working together" title="Event partners" />
          <dl className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
            {PARTNERS.map(([group, names]) => (
              <div key={group} className="card p-5 sm:p-7">
                <dt className="text-sm font-semibold text-sub">{group}</dt>
                {names.map((name) => <dd key={name} className="mt-3 font-display text-lg font-bold leading-snug">{name}</dd>)}
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
