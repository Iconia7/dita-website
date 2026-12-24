import { useRef, useState } from 'react';
import { CheckCircle2, TriangleAlert, Upload } from 'lucide-react';
import { ErrorText, Field } from '../components/ui';
import usePage from '../hooks/usePage';
import { parseCandidates } from '../lib/csv';
import { replaceCandidates } from '../lib/electionApi';

export default function ElectionAdmin() {
  usePage('Election candidates', 'Upload the candidates for a DITA election.');
  const [key, setKey] = useState('');
  const [file, setFile] = useState(null); // { name, candidates }
  const [error, setError] = useState('');
  const [votes, setVotes] = useState(0); // votes that would be deleted, once the server says so
  const [status, setStatus] = useState('form');
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);

  const read = async (chosen) => {
    if (!chosen) return;
    setError('');
    setVotes(0);
    setStatus('form');
    try {
      setFile({ name: chosen.name, candidates: parseCandidates(await chosen.text()) });
    } catch (err) {
      setFile(null);
      setError(err.message);
    }
    input.current.value = ''; // so the same file can be chosen again after a correction
  };

  const upload = async (deleteVotes) => {
    setStatus('sending');
    setError('');
    try {
      await replaceCandidates(file.candidates, key, deleteVotes);
      setStatus('done');
      setVotes(0);
    } catch (err) {
      setVotes(err.data?.votes || 0);
      if (!err.data?.votes) setError(err.message);
      setStatus('form');
    }
  };

  const positions = file ? [...new Set(file.candidates.map((c) => c.position))] : [];

  return (
    <>
      <div className="bg-navy text-white">
        <div className="wrap flex flex-wrap items-center gap-3 py-8 sm:py-10"><span className="rounded-lg bg-gold px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-ink">Admin</span><h1 className="text-3xl sm:text-4xl">Election candidates</h1></div>
      </div>
      <div className="wrap-body grid items-start gap-6 py-10 lg:grid-cols-[1fr_350px]">
        <form onSubmit={(e) => { e.preventDefault(); upload(false); }} className="card min-w-0 space-y-6 p-5 sm:p-8">
          <h2 className="text-3xl">Upload candidates</h2>
          <p className="flex gap-3 rounded-2xl bg-red-tint px-4 py-3.5 text-[15px] text-red-ink"><TriangleAlert size={19} className="mt-0.5 shrink-0" aria-hidden="true" /><span><b>This replaces every candidate on the ballot.</b> Upload only before voting opens.</span></p>
          <Field label="Admin secret key" type="password" required value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" placeholder="Enter secret key" />
          <div>
            <p className="text-sm font-semibold">Candidates file (.csv)</p>
            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); read(e.dataTransfer.files[0]); }}
              className={`mt-2 grid cursor-pointer place-items-center gap-2 rounded-card border-2 border-dashed px-5 py-9 text-center transition focus-within:border-navy ${dragging ? 'border-navy bg-page' : 'border-[#B4C0D0]'}`}
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-page text-navy"><Upload size={22} aria-hidden="true" /></span>
              <span className="text-[17px] font-bold">{file ? file.name : <>Drop the CSV here or <span className="text-navy underline">browse</span></>}</span>
              <span className="text-sm text-sub">{file ? 'Choose another file to replace it' : 'One row per candidate, first row is the header'}</span>
              <input ref={input} type="file" accept=".csv,text/csv" onChange={(e) => read(e.target.files[0])} className="sr-only" />
            </label>
          </div>
          {file && (
            <div className="space-y-3 rounded-3xl bg-page p-5 text-[15px]">
              <p className="font-bold">{file.candidates.length} {file.candidates.length === 1 ? 'candidate' : 'candidates'} for {positions.length} {positions.length === 1 ? 'position' : 'positions'}</p>
              {positions.map((p) => <p key={p} className="break-words"><b>{p}:</b> <span className="text-sub">{file.candidates.filter((c) => c.position === p).map((c) => c.name).join(', ')}</span></p>)}
            </div>
          )}
          <ErrorText>{error}</ErrorText>
          {status === 'done' && <p role="status" className="flex gap-3 rounded-2xl bg-green-tint px-4 py-3.5 font-semibold text-green-ink"><CheckCircle2 size={20} className="shrink-0" aria-hidden="true" />The ballot now has these candidates.</p>}
          {votes > 0 ? (
            <div className="space-y-4 rounded-3xl bg-red-tint p-5 text-red-ink">
              <p><b>{votes} {votes === 1 ? 'vote has' : 'votes have'} already been cast.</b> Replacing the candidates deletes {votes === 1 ? 'it' : 'them'} for good.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setVotes(0)} className="btn bg-white text-ink">Keep the votes</button>
                <button type="button" onClick={() => upload(true)} disabled={status === 'sending'} className="btn bg-red-ink text-white">Delete votes and replace</button>
              </div>
            </div>
          ) : (
            <button type="submit" disabled={!file || !key || status !== 'form'} className="btn-navy w-full sm:w-auto">{status === 'sending' ? 'Uploading…' : <>Replace candidates<Upload size={18} aria-hidden="true" /></>}</button>
          )}
        </form>
        <aside className="card min-w-0 p-6">
          <h2 className="text-xl !tracking-tight">CSV format</h2>
          <p className="mt-1.5 text-[15px] text-sub">The first row names the columns:</p>
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-2xl bg-footer p-4 text-[13px] leading-relaxed text-white">name,position,course,manifesto,image_url</pre>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-sub">
            <li>Write each position the same way for every candidate.</li>
            <li>Put quotes around text that contains a comma.</li>
            <li>course, manifesto and image_url can be left empty or left out.</li>
            <li>image_url is a link that starts with https://</li>
          </ul>
        </aside>
      </div>
    </>
  );
}
