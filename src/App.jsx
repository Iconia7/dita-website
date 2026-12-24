import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import About from './pages/About';
import Contact from './pages/Contact';
import ElectionAdmin from './pages/ElectionAdmin';
import Elections from './pages/Elections';
import Events from './pages/Events';
import HackFest26 from './pages/HackFest26';
import Home from './pages/Home';
import Leadership from './pages/Leadership';
import { Privacy, Terms } from './pages/Legal';
import NotFound from './pages/NotFound';
import Services from './pages/Services';

function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-gold focus:px-4 focus:py-3 focus:font-semibold">Skip to content</a>
      <Navbar />
      <main id="main" className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="events" element={<Events />} />
          <Route path="events/hack-fest-26" element={<HackFest26 />} />
          <Route path="leadership" element={<Leadership />} />
          <Route path="elections" element={<Elections />} />
          <Route path="elections/admin" element={<ElectionAdmin />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
