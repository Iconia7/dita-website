import { useEffect } from 'react';

const set = (selector, attribute, value) => document.head.querySelector(selector)?.setAttribute(attribute, value);

/** Set the browser tab title and what search engines and link previews show for this page. */
export default function usePage(title, description) {
  useEffect(() => {
    const full = title ? `${title} | DITA` : 'DITA | Daystar Information Technology Association';
    const url = `https://dita.co.ke${window.location.pathname}`;
    document.title = full;
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', full);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', url);
    set('link[rel="canonical"]', 'href', url);
  }, [title, description]);
}
