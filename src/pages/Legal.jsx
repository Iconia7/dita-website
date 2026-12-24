import usePage from '../hooks/usePage';
import { CONTACT } from '../lib/site';

const mail = <a href={`mailto:${CONTACT.email}`} className="font-semibold text-navy underline">{CONTACT.email}</a>;

const Page = ({ title, sections }) => (
  <>
    <div className="bg-navy py-12 text-white sm:py-16"><h1 className="wrap text-4xl sm:text-5xl">{title}</h1></div>
    <div className="wrap-body py-10 sm:py-16">
      <div className="card max-w-3xl space-y-8 p-6 sm:p-10">
        {sections.map(([heading, ...paragraphs]) => (
          <section key={heading}>
            <h2 className="text-2xl !tracking-tight">{heading}</h2>
            {paragraphs.map((text, i) => <p key={i} className="mt-3 leading-relaxed text-sub">{text}</p>)}
          </section>
        ))}
      </div>
    </div>
  </>
);

export function Privacy() {
  usePage('Privacy policy', 'What the DITA website and app collect, how it is used and your rights.');
  return (
    <Page
      title="Privacy policy"
      sections={[
        ['What this website collects',
          'When you save a spot at an event: your name, student email, student ID and phone number. When you send us a message: your name, email, phone number if you give one, and the message.',
          'When you vote in a DITA election: your admission number and student email, to check that you can vote and that you vote once.'],
        ['What the app collects', 'Your name, admission number, programme, year of study, phone number and email, plus the posts, stories and photos you choose to share. We also store your unit codes to build your timetable.'],
        ['Your vote', 'We record that you voted, but not who you voted for. Your choices are stored without your name, email or admission number.'],
        ['How we use it', "To run events, answer messages, hold elections, and run the app's timetable, reminders, check-ins, points and membership. We don't sell your data, and we don't share identifying information with anyone else unless the law requires it. The portal password you enter in the app is used once and never stored."],
        ['Your rights', <>You can view and edit your profile in the app at any time. To see, correct or delete what we hold about you, or to delete your account, email {mail}.</>],
      ]}
    />
  );
}

export function Terms() {
  usePage('Terms and conditions', 'The terms for using the DITA website and app.');
  return (
    <Page
      title="Terms and conditions"
      sections={[
        ['Using the site and app', 'By using the DITA website or app you agree to these terms and to all applicable laws and regulations. You may download materials for personal, non-commercial viewing only.'],
        ['No warranty', "Materials are provided on an 'as is' basis. DITA makes no warranties, expressed or implied, including warranties or conditions of merchantability."],
        ['Questions', <>Write to us at {mail}.</>],
      ]}
    />
  );
}
