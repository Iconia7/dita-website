import { ArrowRight, CircleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TINTS } from '../lib/tints';

/** The gold ring decoration. Its parent must be relative and hide what overflows. */
export const Ring = ({ className }) => (
  <span aria-hidden="true" className={`pointer-events-none absolute rounded-full border-gold ${className}`} />
);

export const Hero = ({ eyebrow, title, accent, children, aside }) => (
  <section className="relative overflow-hidden bg-navy text-white">
    <Ring className="-right-14 -top-16 h-36 w-36 border-[22px] sm:-right-24 sm:-top-24 sm:h-72 sm:w-72 sm:border-[44px] lg:-right-32 lg:-top-32 lg:h-[500px] lg:w-[500px] lg:border-[68px]" />
    <div className="wrap relative grid gap-10 py-14 lg:min-h-[420px] lg:grid-cols-[1fr_400px] lg:items-center lg:py-20">
      <div className="min-w-0">
        <p className="eyebrow !text-gold">{eyebrow}</p>
        <h1 className="mt-4 text-[42px] leading-[1.02] sm:text-6xl lg:text-[66px]">
          {title} <span className="block text-gold">{accent}</span>
        </h1>
        {children}
      </div>
      {aside}
    </div>
  </section>
);

export const HeroText = ({ children }) => (
  <p className="mt-6 max-w-[540px] text-base leading-relaxed text-white/80 sm:text-lg">{children}</p>
);

export const Heading = ({ eyebrow, title, children }) => (
  <div className="max-w-2xl">
    <p className="eyebrow">{eyebrow}</p>
    <h2 className="mt-2 text-3xl leading-tight sm:text-[42px]">{title}</h2>
    {children && <p className="mt-3 text-base leading-relaxed text-sub sm:text-[17px]">{children}</p>}
  </div>
);

/** A link with an arrow, to a page of the site (to) or elsewhere (href). */
export const ButtonLink = ({ to, href, className = 'btn-navy', icon: Icon = ArrowRight, children }) => {
  const content = <>{children}<Icon size={18} aria-hidden="true" /></>;
  return to
    ? <Link to={to} className={className}>{content}</Link>
    : <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>;
};

export const IconTile = ({ icon: Icon, tint }) => (
  <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${TINTS[tint]}`}><Icon size={24} aria-hidden="true" /></span>
);

/** Shown when there is nothing to list, or the list could not be loaded. */
export const Notice = ({ icon: Icon, title, children, action }) => (
  <div className="card flex flex-col items-start gap-5 p-7 sm:flex-row sm:items-center sm:p-9">
    <IconTile icon={Icon} tint="blue" />
    <div className="flex-1">
      <h3 className="text-xl">{title}</h3>
      <p className="mt-1.5 leading-relaxed text-sub">{children}</p>
    </div>
    {action}
  </div>
);

export const Skeleton = ({ className }) => <div aria-hidden="true" className={`animate-pulse rounded-card bg-track ${className}`} />;

export const ErrorText = ({ children }) => children && (
  <p role="alert" className="flex items-start gap-2.5 rounded-2xl bg-red-tint px-4 py-3 text-[15px] leading-snug text-red-ink">
    <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{children}
  </p>
);

export const Field = ({ label, as: Input = 'input', error, ...props }) => (
  <label className="block text-sm font-semibold">
    {label}
    <Input {...props} aria-invalid={error ? true : undefined} className="field mt-2 font-normal" />
    {error && <span className="mt-1.5 block font-medium text-red-ink">{error}</span>}
  </label>
);

const initials = (name) => name.replace(/^(dr|mr|mrs|ms|prof|rev|eng)\.?\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** A person's photo, or their initials when there is none or it doesn't load. */
export const Photo = ({ src, name, className }) => (
  <span className={`relative grid shrink-0 place-items-center overflow-hidden bg-blue-tint font-display font-extrabold text-blue-ink ${className}`}>
    <span aria-hidden="true">{initials(name)}</span>
    {src && (
      <img src={src} alt={name} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" onError={(e) => { e.currentTarget.hidden = true; }} />
    )}
  </span>
);
