import { Github, Linkedin, UsersRound } from 'lucide-react';
import { ButtonLink, Heading, Hero, HeroText, Notice, Photo, Skeleton } from '../components/ui';
import useLive from '../hooks/useLive';
import usePage from '../hooks/usePage';
import { getSite } from '../lib/api';

const Social = ({ href, icon: Icon, label }) => href && (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-2xl bg-page text-navy hover:bg-track"><Icon size={19} aria-hidden="true" /></a>
);

const Mentor = ({ person }) => (
  <article className="card p-3.5">
    <Photo src={person.photo} name={person.name} className="aspect-[4/3] w-full rounded-[20px] text-6xl" />
    <div className="p-3 pt-5">
      <p className="inline-block rounded-lg bg-yellow-tint px-2.5 py-1 text-[13px] font-semibold text-yellow-ink">{person.role}</p>
      <h3 className="mt-3 text-2xl">{person.name}</h3>
      {person.bio && <p className="mt-1.5 leading-relaxed text-sub">{person.bio}</p>}
    </div>
  </article>
);

const Member = ({ person }) => (
  <article className="card p-2.5 sm:p-3.5">
    <Photo src={person.photo} name={person.name} className="aspect-square w-full rounded-[20px] text-4xl sm:text-5xl" />
    <div className="p-2 pt-3.5">
      <p className="inline-block rounded-lg bg-blue-tint px-2 py-1 text-xs font-semibold text-blue-ink sm:text-[13px]">{person.role}</p>
      <h3 className="mt-2 break-words text-lg leading-tight sm:text-xl">{person.name}</h3>
      {(person.linkedin_url || person.github_url) && (
        <p className="mt-3 flex gap-2">
          <Social href={person.linkedin_url} icon={Linkedin} label={`${person.name} on LinkedIn`} />
          <Social href={person.github_url} icon={Github} label={`${person.name} on GitHub`} />
        </p>
      )}
    </div>
  </article>
);

export default function Leadership() {
  usePage('Leadership', 'The faculty mentors and student executive council behind DITA at Daystar University.');
  const { data: site, loading } = useLive(getSite);
  const mentors = site?.leaders.filter((l) => l.group === 'university') || [];
  const council = site?.leaders.filter((l) => l.group === 'council') || [];
  return (
    <>
      <Hero eyebrow="The team" title="Leading with" accent="vision and purpose.">
        <HeroText>Meet the faculty mentors and student leaders driving innovation at Daystar University.</HeroText>
      </Hero>
      <div className="wrap-body space-y-14 py-10 sm:space-y-20 sm:py-16">
        {loading && <div role="status" aria-label="Loading the team" className="grid grid-cols-2 gap-5 lg:grid-cols-4">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-72" />)}</div>}
        {mentors.length > 0 && (
          <section>
            <Heading eyebrow="Mentorship" title="University leadership" />
            <div className="mt-7 grid gap-5 md:grid-cols-2">{mentors.map((p) => <Mentor key={p.id} person={p} />)}</div>
          </section>
        )}
        {council.length > 0 && (
          <section>
            <Heading eyebrow="Governance" title="The executive council" />
            <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{council.map((p) => <Member key={p.id} person={p} />)}</div>
          </section>
        )}
        {!loading && !mentors.length && !council.length && (
          <Notice icon={UsersRound} title="Want to reach the council?" action={<ButtonLink to="/contact">Contact us</ButtonLink>}>
            Profiles of the current team aren&apos;t available here right now. Send a message and the right person will answer.
          </Notice>
        )}
      </div>
    </>
  );
}
