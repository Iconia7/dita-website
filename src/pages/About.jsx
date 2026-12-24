import { Eye, Heart, Target } from 'lucide-react';
import { ButtonLink, Heading, Hero, HeroText, IconTile } from '../components/ui';
import useLive from '../hooks/useLive';
import usePage from '../hooks/usePage';
import { getSite } from '../lib/api';
import { PLAY_STORE } from '../lib/site';

const CARDS = [
  ['Our mission', Target, 'blue', 'Equip students with practical technical skills, bridge the gap between academia and industry, and build a supportive community for peer learning.'],
  ['Our vision', Eye, 'yellow', 'To be the leading student-run technology association in the region, producing world-class developers, designers and tech leaders.'],
  ['Our values', Heart, 'green', 'Innovation, collaboration, integrity and excellence. We lift others as we climb and share knowledge freely.'],
];

export default function About() {
  usePage('About us', 'How DITA grew from a study group into the student technology association of Daystar University, and what we stand for.');
  const { data: site } = useLive(getSite);
  const members = site?.stats.active_members;
  const timeline = [
    ['2024', 'A study group', 'A handful of ICT students meeting after class to build together.'],
    ['2025', 'An association', 'DITA registers as an official student association with an executive council.'],
    ['2026', 'A movement', `${members > 1 ? `${members.toLocaleString('en')} active members, an` : 'An'} official app and inter-university hackathons.`],
  ];
  return (
    <>
      <Hero eyebrow="Our story" title="More than just" accent="lines of code.">
        <HeroText>We are building a culture of innovation, excellence and technological leadership at Daystar University. Built by students, for students.</HeroText>
      </Hero>
      <div className="wrap-body space-y-14 py-10 sm:space-y-20 sm:py-16">
        <section aria-label="What we stand for" className="grid gap-4 md:grid-cols-3 md:gap-5">
          {CARDS.map(([title, icon, tint, text]) => (
            <div key={title} className="card flex gap-4 p-5 md:block md:p-7">
              <IconTile icon={icon} tint={tint} />
              <div><h2 className="text-xl font-bold !tracking-tight md:mt-6 md:text-2xl">{title}</h2><p className="mt-2 leading-relaxed text-sub">{text}</p></div>
            </div>
          ))}
        </section>
        <section>
          <Heading eyebrow="Since 2024" title="From a study group to a movement.">Whether you are a complete beginner or a seasoned pro, there is a place for you here.</Heading>
          <ol className="mt-9 grid gap-7 md:grid-cols-3">
            {timeline.map(([year, title, text], i) => (
              <li key={year} className={`border-l-4 pl-5 md:border-l-0 md:border-t-4 md:pl-0 md:pt-6 ${i === timeline.length - 1 ? 'border-gold' : 'border-[#C5CFDD]'}`}>
                <p className="font-display text-3xl font-extrabold text-navy md:text-4xl">{year}</p>
                <h3 className="mt-1 text-lg">{title}</h3>
                <p className="mt-1.5 leading-relaxed text-sub">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-6 rounded-[32px] bg-gold p-7 sm:p-11 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-3xl sm:text-4xl">Join the movement.</h2><p className="mt-2 text-[17px] text-ink/80">Membership is open to every Daystar student, whatever you study.</p></div>
          <ButtonLink href={PLAY_STORE}>Become a member</ButtonLink>
        </section>
      </div>
    </>
  );
}
