import { request } from './request';

const API_URL = import.meta.env.VITE_SITE_API_URL || 'https://api.dita.co.ke/api';

export const getSite = () => request(`${API_URL}/site/`);
export const getEvents = () => request(`${API_URL}/events/`);
export const getAnnouncements = () => request(`${API_URL}/announcements/`);
export const registerForEvent = (id, details) => request(`${API_URL}/events/${id}/register/`, { method: 'POST', body: details });
export const sendMessage = (message) => request(`${API_URL}/contact/`, { method: 'POST', body: message });
