import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, Lock, LogOut, RefreshCw, ShieldCheck, Vote } from 'lucide-react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { ButtonLink, ErrorText, Field, Hero, HeroText, Notice, Photo, Skeleton } from '../components/ui';
import useLive from '../hooks/useLive';
import usePage from '../hooks/usePage';
import { getSite } from '../lib/api';
import { dateTime } from '../lib/dates';
import { castBallot, getBallot, getCandidates, getElection, getResults, hasSession, savedChoices, sendCode, signOut, verifyCode } from '../lib/electionApi';

const STEPS = ['Verify', 'Vote', 'Results'];

const Steps = ({ current, dark }) => (
  <ol className="flex items-center gap-2 text-sm sm:gap-3 sm:text-[15px]">
    {STEPS.map((name, i) => {
      const done = i < current || current === 2;
      const active = i === current && !done;
      return (
        <li key={name} aria-current={i === current ? 'step' : undefined} className={`flex items-center gap-2 sm:gap-3 ${i ? 'flex-1' : ''}`}>
          {i > 0 && <span aria-hidden="true" className={`h-0.5 min-w-3 flex-1 sm:min-w-10 ${i <= current ? 'bg-green-ink' : 'bg-line'}`} />}
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold ${done ? 'bg-green-ink text-white' : active ? 'bg-navy text-white' : 'border-2 border-line text-sub'}`}>
            {done ? <Check size={17} strokeWidth={3} aria-label="Done" /> : i + 1}
          </span>
          <span className={`${dark || done || active ? 'font-bold' : 'text-sub'} ${i === current ? '' : 'max-[359px]:sr-only'}`}>{name}</span>
        </li>
      );
    })}
  </ol>
);

const TitleBar = ({ title, children }) => (
  <div className="bg-navy text-white">
    <div className="wrap flex flex-wrap items-center justify-between gap-5 py-8 sm:py-10"><h1 className="text-3xl sm:text-4xl">{title}</h1>{children}</div>
  </div>
);

const useCountdown = (until) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, Math.ceil((until - now) / 1000));
};

const PROMISES = [
  [ShieldCheck, 'Student email verification', 'A one-time code proves it is you'],
  [Lock, 'Anonymous ballot', 'No one can see who you voted for'],
  [Vote, 'Live results', 'Watch the tally update after you vote'],
];

const Promises = ({ className, item }) => (
  <ul className={`space-y-3 ${className}`}>
    {PROMISES.map(([Icon, title, text]) => (
      <li key={title} className={`flex items-center gap-4 rounded-3xl p-4 ${item}`}>
        <Icon size={22} className="shrink-0 text-navy lg:text-gold" aria-hidden="true" /><span><b className="block">{title}</b><span className="text-sm opacity-80">{text}</span></span>
      </li>
    ))}
  </ul>
);

function VerifyForm({ election, message, onSent }) {
  const [error, setError] = useState(message);
  const [sending, setSending] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const { email, admission } = Object.fromEntries(new FormData(e.currentTarget));
    setSending(true);
    setError('');
    try {
      const { expiresIn, resendIn } = await sendCode(email.trim(), admission.trim());
      onSent({ email: email.trim(), admission: admission.trim(), expires: Date.now() + expiresIn * 1000, resendAt: Date.now() + resendIn * 1000 });
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="text-3xl">{election.membersOnly ? "Verify you're a member" : "Verify it's you"}</h2>
        <p className="mt-1.5 text-sub">
          {election.phase === 'closed' ? 'Voting has closed. Verify your student email to see the results.' : "We'll send a 6-digit code to your student email."}
        </p>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Admission number" name="admission" required placeholder="23-0000" maxLength={20} autoComplete="off" />
        <Field label="Student email" name="email" type="email" required placeholder="name@daystar.ac.ke" autoComplete="email" />
      </div>
      <p className="flex gap-3 rounded-2xl bg-page px-4 py-3.5 text-sm text-sub">
        <ShieldCheck size={19} className="shrink-0 text-green-ink" aria-hidden="true" />
        Your code expires in 10 minutes. {election.membersOnly ? 'Only paid-up association members can vote.' : 'Only students registered in the DITA app can vote.'}
      </p>
      <button type="submit" disabled={sending} className="btn-navy w-full sm:w-auto">{sending ? 'Sending…' : <>Send my code<ArrowRight size={18} aria-hidden="true" /></>}</button>
    </form>
  );
}

const masked = (email) => `${email[0]}•••••@${email.split('@')[1]}`;

function CodeForm({ sent, onSent, onVerified, onBack }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const left = useCountdown(sent.expires);
  const resendIn = useCountdown(sent.resendAt);
  useEffect(() => { input.current.focus(); }, []);

  const attempt = async (work) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err.message);
      setCode('');
      input.current?.focus();
    }
    setBusy(false);
  };
  const submit = (e) => {
    e.preventDefault();
    attempt(async () => { await verifyCode(sent.email, code); onVerified(); });
  };
  const resend = () => attempt(async () => {
    const { expiresIn, resendIn: wait } = await sendCode(sent.email, sent.admission);
    onSent({ ...sent, expires: Date.now() + expiresIn * 1000, resendAt: Date.now() + wait * 1000 });
  });

  return (
    <form onSubmit={submit} className="space-y-5">
      <div><h2 className="text-3xl">Enter your code</h2><p className="mt-1.5 text-sub">We sent a 6-digit code to <b className="text-ink">{masked(sent.email)}</b>.</p></div>
      <ErrorText>{error}</ErrorText>
      <label className="relative block">
        <span className="sr-only">6-digit code</span>
        <input
          ref={input} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code"
          required pattern="\d{6}" title="6 digits" className="peer absolute inset-0 h-full w-full cursor-text opacity-0"
        />
        <span aria-hidden="true" className="grid grid-cols-6 gap-2 sm:gap-3 peer-focus:[&>[data-next=true]]:border-navy">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} data-next={i === Math.min(code.length, 5)} className="grid h-14 place-items-center rounded-2xl border-2 border-transparent bg-page font-display text-2xl font-extrabold sm:h-[68px]">{code[i]}</span>
          ))}
        </span>
      </label>
      <div className="flex flex-wrap justify-between gap-x-5 gap-y-1 text-sm text-sub">
        <p>{left > 0 ? <>Code expires in <b className="tabular-nums text-ink">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b></> : 'This code has expired.'}</p>
        {resendIn > 0
          ? <p>You can ask for a new one in {resendIn}s</p>
          : <button type="button" onClick={resend} disabled={busy} className="font-bold text-navy underline underline-offset-2">Didn&apos;t get it? Send again</button>}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy || code.length < 6 || left === 0} className="btn-navy">{busy ? 'Checking…' : <>Verify and continue<ArrowRight size={18} aria-hidden="true" /></>}</button>
        <button type="button" onClick={onBack} className="btn-soft">Use another email</button>
      </div>
    </form>
  );
}

const Turnout = ({ election, site }) => {
  const total = election.membersOnly ? site?.stats.active_members : site?.stats.app_students;
  return <b className="text-ink">{election.voted.toLocaleString('en')}{total >= election.voted && total > 0 ? ` of ${total.toLocaleString('en')}` : ''}</b>;
};

const Candidate = ({ candidate, checked, onChoose }) => (
  <label className="flex cursor-pointer gap-4 rounded-3xl border-2 border-line p-4 transition has-[:checked]:border-navy has-[:checked]:bg-[#EDF2FA] has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-gold">
    <Photo src={candidate.image_url} name={candidate.name} className="h-[72px] w-[72px] rounded-2xl text-2xl" />
    <span className="min-w-0 flex-1">
      <b className="block break-words font-display text-xl leading-tight">{candidate.name}</b>
      {candidate.course && <span className="block text-sm text-sub">{candidate.course}</span>}
      {candidate.manifesto && <span className="mt-1.5 block break-words text-[15px] leading-relaxed">{candidate.manifesto}</span>}
    </span>
    <input type="radio" name="candidate" checked={checked} onChange={onChoose} className="h-6 w-6 shrink-0 accent-navy" />
  </label>
);

function Ballot({ election, site, candidates, onCast, onSessionEnd }) {
  const { positions } = election;
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const top = useRef(null);
  const review = index === positions.length;
  const position = positions[index];
  const go = (to) => {
    setIndex(to);
    setError('');
    top.current.scrollIntoView({ block: 'start' });
  };
  const skip = () => {
    setChoices(Object.fromEntries(Object.entries(choices).filter(([p]) => p !== position)));
    go(index + 1);
  };
  const submit = async () => {
    setSending(true);
    setError('');
    try {
      await castBallot(Object.values(choices).map((c) => c.id));
      onCast();
    } catch (err) {
      if (err.status === 401) onSessionEnd(err.message);
      else if (err.status === 409) onCast(); // Already cast, on another device or by a request whose answer was lost
      else { setError(err.message); setSending(false); }
    }
  };

  return (
    <div ref={top} className="wrap-body grid scroll-mt-24 items-start gap-6 py-8 sm:py-10 lg:grid-cols-[1fr_340px]">
      <section className="card space-y-6 p-5 sm:p-8">
        <Steps current={1} />
        {review ? (
          <>
            <div><h2 className="text-3xl">Check your ballot</h2><p className="mt-1.5 text-sub">You can&apos;t change your vote after you cast it.</p></div>
            <ul className="divide-y divide-line">
              {positions.map((p, i) => (
                <li key={p} className="flex items-center gap-4 py-3.5">
                  <span className="min-w-0 flex-1"><span className="block text-sm text-sub">{p}</span><b className={`break-words ${choices[p] ? '' : 'text-red-ink'}`}>{choices[p]?.name || 'Skipped, no vote'}</b></span>
                  <button type="button" onClick={() => go(i)} aria-label={`Change ${p}`} className="min-h-[44px] px-2 font-bold text-navy hover:underline">Change</button>
                </li>
              ))}
            </ul>
            <ErrorText>{error}</ErrorText>
            <button type="button" onClick={submit} disabled={sending || !Object.keys(choices).length} className="btn-navy w-full sm:w-auto">{sending ? 'Casting…' : <>Cast my ballot<Vote size={18} aria-hidden="true" /></>}</button>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="text-3xl">{position}</h2><p className="text-sm text-sub">Position {index + 1} of {positions.length}</p>
              <p className="mt-1.5 w-full text-sub">Choose one candidate. You can review everything before you cast your ballot.</p>
            </div>
            <fieldset className="space-y-3">
              <legend className="sr-only">Candidates for {position}</legend>
              {candidates.filter((c) => c.position === position).map((c) => (
                <Candidate key={c.id} candidate={c} checked={choices[position]?.id === c.id} onChoose={() => setChoices({ ...choices, [position]: c })} />
              ))}
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex gap-6">
                {index > 0 && <button type="button" onClick={() => go(index - 1)} className="min-h-[44px] font-semibold text-sub hover:text-ink">Back</button>}
                <button type="button" onClick={skip} className="min-h-[44px] font-semibold text-sub hover:text-ink">Skip this position</button>
              </span>
              <button type="button" onClick={() => go(index + 1)} disabled={!choices[position]} className="btn-navy">
                {index === positions.length - 1 ? 'Review ballot' : 'Next position'}<ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </section>
      <aside className="card p-6">
        <h2 className="text-xl !tracking-tight">Your ballot</h2>
        <ul className="mt-4 space-y-3">
          {positions.map((p, i) => (
            <li key={p} className="flex items-center gap-3 text-[15px]">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${choices[p] ? 'bg-green-ink text-white' : 'bg-track'}`}>{choices[p] && <Check size={14} strokeWidth={3} aria-label="Chosen" />}</span>
              <span className={i === index ? 'font-bold' : 'text-sub'}>{p}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-sub">Turnout so far: <Turnout election={election} site={site} />. The live tally opens once you have voted.</p>
      </aside>
    </div>
  );
}

function Results({ election, site, onSignOut, onSessionEnd, refreshElection }) {
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [mine] = useState(savedChoices);
  const closed = election.phase === 'closed';

  const load = useCallback(async () => {
    try {
      setResults(await getResults());
      setError('');
    } catch (err) {
      if (err.status === 401) onSessionEnd(err.message);
      else setError(err.message);
    }
  }, [onSessionEnd]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set only once the answer arrives
    load();
    if (closed) return undefined;
    const timer = setInterval(() => { load(); refreshElection(); }, 30000);
    return () => clearInterval(timer);
  }, [load, closed, refreshElection]);

  const groups = election.positions.map((position) => {
    const candidates = (results || []).filter((r) => r.position === position);
    const total = candidates.reduce((sum, c) => sum + c.vote_count, 0);
    const most = Math.max(...candidates.map((c) => c.vote_count));
    return { position, candidates, total, most, leaders: total ? candidates.filter((c) => c.vote_count === most) : [] };
  });

  return (
    <div className="wrap-body space-y-9 py-8 sm:py-10">
      <section className="card flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-green-tint text-green-ink"><Check size={28} strokeWidth={3} aria-hidden="true" /></span>
        <div className="flex-1">
          <h2 className="text-2xl sm:text-[28px]">{closed ? 'Voting has closed.' : 'Ballot cast. Thank you for voting.'}</h2>
          <p className="mt-1 text-sub">{closed ? 'These are the final counts.' : 'Your vote is recorded anonymously. Results below update live until polls close.'}</p>
        </div>
        <button type="button" onClick={onSignOut} className="btn-soft"><LogOut size={17} aria-hidden="true" />Sign out and finish</button>
      </section>
      <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-3 text-3xl">{!closed && <span aria-hidden="true" className="h-3 w-3 rounded-full bg-green-ink" />}{closed ? 'Final results' : 'Live election tally'}</h2>
          <p className="text-sm text-sub">{election.closesAt && <>Polls {closed ? 'closed' : 'close'} <b className="text-ink">{dateTime(election.closesAt)}</b> · </>}Turnout <Turnout election={election} site={site} /></p>
        </div>
        <ErrorText>{error}</ErrorText>
        {!results && !error && <Skeleton className="h-56" />}
        {results && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {groups.map(({ position, candidates, total, most, leaders }) => (
              <article key={position} className="card p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl leading-tight">{position}</h3>
                  {leaders.length > 0 && <span className="rounded-lg bg-green-tint px-2.5 py-1 text-xs font-semibold text-green-ink">{leaders.length > 1 ? 'Tied' : `${closed ? 'Most votes' : 'Leading'}: ${leaders[0].name}`}</span>}
                </div>
                <ul className="mt-4 space-y-4">
                  {candidates.map((c) => {
                    const share = total ? Math.round((c.vote_count / total) * 100) : 0;
                    return (
                      <li key={c.id}>
                        <p className="flex justify-between gap-3 text-[15px] font-semibold"><span className="min-w-0 break-words">{c.name}{mine.includes(c.id) && <span className="font-normal text-sub"> · your vote</span>}</span><span>{share}%</span></p>
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-page"><div className={`h-full rounded-full transition-[width] duration-700 ${total && c.vote_count === most ? 'bg-navy' : 'bg-[#9DB3D1]'}`} style={{ width: `${share}%` }} /></div>
                        <p className="mt-1 text-xs text-sub">{c.vote_count} {c.vote_count === 1 ? 'vote' : 'votes'}</p>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/** An open or closed election: verify, then the ballot or the results. */
function Portal({ election, site, refreshElection }) {
  // verify, code, opening, ballot, results
  const [stage, setStage] = useState(() => (hasSession() ? 'opening' : 'verify'));
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(null);
  const [voter, setVoter] = useState(null);
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    if (stage === 'ballot' || stage === 'results') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [stage]);

  const endSession = useCallback((text = '') => {
    signOut();
    setMessage(text);
    setStage('verify');
  }, []);

  useEffect(() => {
    if (stage !== 'opening') return undefined;
    let current = true;
    (async () => {
      try {
        const [ballot, list] = await Promise.all([getBallot(), getCandidates()]);
        if (!current) return;
        setVoter(ballot);
        setCandidates(list);
        setStage(ballot.finished || election.phase === 'closed' ? 'results' : 'ballot');
      } catch (err) {
        if (!current) return;
        if (err.status === 401) endSession(err.message);
        else { setMessage(err.message); setStage('failed'); }
      }
    })();
    return () => { current = false; };
  }, [stage, election.phase, endSession]);

  if (stage === 'results') {
    return (
      <>
        <TitleBar title={election.name}><div className="w-full max-w-[420px] sm:w-auto sm:min-w-[380px]"><Steps current={2} dark /></div></TitleBar>
        <Results election={election} site={site} onSignOut={() => endSession()} onSessionEnd={endSession} refreshElection={refreshElection} />
      </>
    );
  }
  if (stage === 'ballot') {
    return (
      <>
        <TitleBar title="Cast your ballot"><p className="flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2.5 text-sm"><ShieldCheck size={17} className="text-gold" aria-hidden="true" />Verified as {voter.admissionNumber}</p></TitleBar>
        <Ballot election={election} site={site} candidates={candidates} onCast={() => { refreshElection(); setStage('results'); }} onSessionEnd={endSession} />
      </>
    );
  }
  return (
    <>
      {stage === 'verify' ? <Intro election={election} /> : <TitleBar title={election.name} />}
      <div className="wrap-body space-y-6 py-8 sm:py-14">
        <section className="card mx-auto max-w-[790px] space-y-8 p-5 sm:p-8">
          <Steps current={0} />
          {stage === 'verify' && <VerifyForm election={election} message={message} onSent={(details) => { setMessage(''); setSent(details); setStage('code'); }} />}
          {stage === 'code' && <CodeForm sent={sent} onSent={setSent} onVerified={() => setStage('opening')} onBack={() => setStage('verify')} />}
          {stage === 'opening' && <p role="status" className="py-8 text-center text-sub">Opening your ballot…</p>}
          {stage === 'failed' && <div className="space-y-5"><ErrorText>{message}</ErrorText><button type="button" onClick={() => setStage('opening')} className="btn-navy">Try again</button></div>}
        </section>
        {stage === 'verify' && <Promises className="lg:hidden" item="bg-white" />}
      </div>
    </>
  );
}

const Intro = ({ election }) => (
  <Hero
    eyebrow={election?.name || 'DITA elections'} title="Your voice," accent="your choice."
    aside={<Promises className="hidden lg:block" item="bg-[#1B4875]" />}
  >
    <HeroText>Vote for your next executive council. Only verified {election?.membersOnly ? 'DITA members' : 'students'} can vote, and every ballot is anonymous.</HeroText>
  </Hero>
);

export default function Elections() {
  usePage('Elections', 'Verify your student email and vote for the DITA executive council. Every ballot is anonymous.');
  const [params] = useSearchParams();
  const { data: election, error, loading, refresh } = useLive(getElection);
  const { data: site } = useLive(getSite);

  if (params.get('admin') === 'true') return <Navigate to="/elections/admin" replace />;
  if (election?.phase === 'open' || election?.phase === 'closed') return <Portal election={election} site={site} refreshElection={refresh} />;
  const retry = <button type="button" onClick={refresh} className="btn-navy"><RefreshCw size={17} aria-hidden="true" />Check again</button>;
  return (
    <>
      <Intro election={election} />
      <div className="wrap-body space-y-6 py-10 sm:py-16">
        {loading && <Skeleton className="h-40" />}
        {!loading && !election && error && <Notice icon={Vote} title="Voting isn't available right now" action={retry}>The election service isn&apos;t answering. If voting is meant to be open, check again in a few minutes.</Notice>}
        {election?.phase === 'none' && <Notice icon={Vote} title="No election is running" action={<ButtonLink to="/leadership">Meet the team</ButtonLink>}>When the next one is called, the candidates and the ballot appear here.</Notice>}
        {election?.phase === 'upcoming' && <Notice icon={Clock} title={election.opensAt ? `Voting opens ${dateTime(election.opensAt)}` : 'Voting opens soon'} action={retry}>{!election.opensAt && 'The date will be announced. '}Positions on the ballot: {election.positions.join(', ')}.</Notice>}
        <Promises className="lg:hidden" item="bg-white" />
      </div>
    </>
  );
}
