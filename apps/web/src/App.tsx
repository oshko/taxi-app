import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import { Button } from '@relay/design-system';
import { useNavigate } from 'react-router-dom';

import { Footer } from './components/Footer';
import { Nav } from './components/Nav';
import { Section, H2 } from './components/layout';
import { AboutPage } from './pages/AboutPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';

/** The prototype's `go()` scrolled to top on every page change; routing should too. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <Nav />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Section style={{ textAlign: 'center', paddingTop: 120, paddingBottom: 120 }}>
      <H2>That road doesn't go anywhere.</H2>
      <p style={{ fontSize: 17, color: 'var(--text-muted)', marginTop: 12 }}>
        The page you're looking for isn't here.
      </p>
      <div style={{ marginTop: 28 }}>
        <Button variant="primary" size="lg" onClick={() => navigate('/')}>
          Back home
        </Button>
      </div>
    </Section>
  );
}
