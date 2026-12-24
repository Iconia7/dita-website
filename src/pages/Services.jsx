import { BookOpen, BriefcaseBusiness, CodeXml, Mic, Trophy, UsersRound } from 'lucide-react';
import { ButtonLink, Heading, Hero, HeroText, IconTile } from '../components/ui';
import useLive from '../hooks/useLive';
import usePage from '../hooks/usePage';
import { getSite } from '../lib/api';
import { liveStats } from '../lib/site';

const PROGRAMS = [
  ['Coding bootcamps', CodeXml, 'blue', 'Hands-on Flutter, React and Python tracks, from first line of code to deployed app.'],
  ['Peer mentorship', UsersRound, 'green', 'Get paired with a senior student who reviews your projects and helps you grow.'],
  ['Hackathons', Trophy, 'yellow', 'Build in a team over a weekend, pitch to judges and win real prizes.'],
  ['Career development', BriefcaseBusiness, 'red', 'CV clinics, mock interviews and internship leads from our partners.'],
  ['Academic support', BookOpen, 'purple', 'Past papers, notes and study groups for every ICT unit.'],
  ['Tech talks', Mic, 'blue', 'Engineers and founders share how the industry really works.'],
];

export default function Services() {
  usePage('Services', 'Coding bootcamps, peer mentorship, hackathons, career development, academic support and tech talks for Daystar University students.');
  const { data: site } = useLive(getSite);
  const stats = [...liveStats(site?.stats).slice(0, 2), { value: PROGRAMS.length, label: 'core programs', short: 'Programs' }];
  return (
    <>
      <Hero
        eyebrow="What we do" title="Empowering your" accent="tech journey."
        aside={(
          <dl className="grid auto-cols-fr grid-flow-col gap-3 lg:grid-flow-row">
            {stats.map(({ value, label, short }, i) => (
              <div key={label} className="flex flex-col-reverse justify-end rounded-3xl bg-[#1B4875] p-3 sm:p-4 lg:px-6 lg:py-5">
                <dt className="text-sm text-white/80"><span className="lg:hidden">{short}</span><span className="hidden first-letter:uppercase lg:block">{label}</span></dt>
                <dd className={`font-display text-3xl font-extrabold lg:text-[40px] lg:leading-tight ${i === 0 ? 'text-gold' : ''}`}>{value.toLocaleString('en')}</dd>
              </div>
            ))}
          </dl>
        )}
      >
        <HeroText>From writing your first line of code to landing your first job, DITA supports every step of your career.</HeroText>
      </Hero>
      <div className="wrap-body space-y-12 py-10 sm:py-16">
        <section>
          <Heading eyebrow="Core programs" title="Six ways to grow with DITA" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {PROGRAMS.map(([title, icon, tint, text]) => (
              <div key={title} className="card flex gap-4 p-5 sm:block sm:p-7">
                <IconTile icon={icon} tint={tint} />
                <div><h3 className="text-xl sm:mt-5">{title}</h3><p className="mt-2 leading-relaxed text-sub">{text}</p></div>
              </div>
            ))}
          </div>
        </section>
        <section className="card flex flex-col gap-5 p-6 sm:p-10 md:flex-row md:items-center">
          <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-3xl bg-navy text-gold"><Trophy size={30} aria-hidden="true" /></span>
          <div className="flex-1"><h2 className="text-2xl sm:text-[32px]">Have a project idea?</h2><p className="mt-1.5 text-[17px] text-sub">Bring it to our next hackathon and build it with a team.</p></div>
          <ButtonLink to="/events">View calendar</ButtonLink>
        </section>
      </div>
    </>
  );
}
