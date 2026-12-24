export const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.dita.mobile';
export const EXAM_TIMETABLE = 'https://api.dita.co.ke/public/exams/';
export const STUDENT_PORTAL = 'https://student.daystar.ac.ke';
export const E_LEARNING = 'https://elearning.daystar.ac.ke';

// Used until the server answers, or if it can't be reached
export const CONTACT = { email: 'dita@daystar.ac.ke', phone: '', phone_hours: '', office: 'Athi River Campus, ICT Building' };

/** The live counts worth showing, best first. A count of zero says nothing, so it is left out. */
export const liveStats = (stats) => [
  { value: stats?.active_members, label: 'active members', short: 'Members' },
  { value: stats?.app_students, label: 'students on the app', short: 'On the app' },
  { value: stats?.events_held, label: 'events held', short: 'Events held' },
].filter((s) => s.value > 0);
