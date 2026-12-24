import { request } from './request';

const API_URL = import.meta.env.VITE_API_URL || 'https://elections-api.dita.co.ke/api';
const TOKEN = 'dita_voter_token';
const CHOICES = 'dita_ballot_choices';

// Kept only until the tab closes, because voters may share a computer
const authorized = () => ({ Authorization: `Bearer ${sessionStorage.getItem(TOKEN)}` });

export const hasSession = () => Boolean(sessionStorage.getItem(TOKEN));
export const signOut = () => {
  sessionStorage.removeItem(TOKEN);
  sessionStorage.removeItem(CHOICES);
};
/** Who this visitor chose. The server can't tell, so only this tab knows. */
export const savedChoices = () => JSON.parse(sessionStorage.getItem(CHOICES) || '[]');

export const getElection = () => request(`${API_URL}/election`);
export const getCandidates = () => request(`${API_URL}/candidates`);
export const sendCode = (email, admissionNumber) =>
  request(`${API_URL}/auth/send-otp`, { method: 'POST', body: { email, admissionNumber } });
export const verifyCode = async (email, otp) => {
  const { token } = await request(`${API_URL}/auth/verify-otp`, { method: 'POST', body: { email, otp } });
  signOut();
  sessionStorage.setItem(TOKEN, token);
};
export const getBallot = () => request(`${API_URL}/ballot`, { headers: authorized() });
export const castBallot = async (candidateIds) => {
  await request(`${API_URL}/ballot`, { method: 'POST', body: { candidateIds }, headers: authorized() });
  sessionStorage.setItem(CHOICES, JSON.stringify(candidateIds));
};
export const getResults = () => request(`${API_URL}/results`, { headers: authorized() });
export const replaceCandidates = (candidates, adminKey, deleteVotes) =>
  request(`${API_URL}/admin/candidates/bulk`, {
    method: 'POST', body: { candidates, deleteVotes }, headers: { 'X-Internal-Key': adminKey },
  });
