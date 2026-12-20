import React, { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EventModal from './components/EventModal';
import IntroAnimation from './components/IntroAnimation';
import DynamicBackground from './components/DynamicBackground';
import CircularLoader from './components/CircularLoader';
import {
  FESTIVE_SEASON,
  FestiveToggle,
  SnowScene,
  Snowfall,
  SettledSnow,
  readFestivePreference,
  saveFestivePreference,
} from './components/Festive';
import { getApiBaseUrl } from './config/api';

import NotFound from './pages/NotFound';
import { PAGE_TITLES, PAGE_DESCRIPTIONS } from './data/pageMeta';

// Route-based code-split dynamic imports for optimal load times
const Home = lazy(() => import('./pages/Home'));
const Events = lazy(() => import('./pages/Events'));
const Team = lazy(() => import('./pages/Team'));
const Recruitment = lazy(() => import('./pages/Recruitment'));
const RecruitmentApply = lazy(() => import('./pages/RecruitmentApply'));
const Contact = lazy(() => import('./pages/Contact'));
const AllEvents = lazy(() => import('./pages/AllEvents'));

const INTRO_KEY = 'celestius-intro-seen';

const hasSeenIntro = () => {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
};

export default function App() {
  const getInitialPage = () => {
    const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    const rawHash = window.location.hash.replace('#', '').toLowerCase();
    
    if (rawPath === '' || rawPath === 'home') {
      return 'home';
    }
    if (rawPath === 'recruitment/apply' || rawPath === 'apply') {
      return 'recruitment/apply';
    }
    if (rawPath === 'all-events' || rawPath === 'events/all') {
      return 'all-events';
    }

    const validPages = ['home', 'events', 'team', 'recruitment', 'contact', 'recruitment/apply', 'all-events'];

    if (validPages.includes(rawPath)) {
      return rawPath;
    }

    // Redirect obsolete auth paths directly to home
    if (['login', 'auth', 'sign-in', 'sign-up', 'dashboard', 'profile', 'sso-callback'].includes(rawPath)) {
      window.history.replaceState(null, '', '/');
      return 'home';
    }

    // Automatically migrate any legacy #hash links (e.g. /#recruitment -> /recruitment)
    if (validPages.includes(rawHash)) {
      const cleanPath = rawHash === 'home' ? '/' : `/${rawHash}`;
      window.history.replaceState(null, '', cleanPath);
      return rawHash;
    }
    return 'not-found';
  };

  const initialPage = getInitialPage();
  const [activePage, setActivePage] = useState(initialPage);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [festive, setFestive] = useState(readFestivePreference);

  const toggleFestive = () => {
    saveFestivePreference(!festive);
    setFestive(!festive);
  };
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // Show intro animation on valid initial loads, but NEVER on 404
  const [showIntro, setShowIntro] = useState(() => initialPage !== 'not-found' && !hasSeenIntro());
  const [introCompleted, setIntroCompleted] = useState(() => !showIntro);

  // Global recruitment open status control step
  // Strictly defaults to false (closed) so if backend is disconnected, applications remain closed
  const [recruitmentOpenStatus, setRecruitmentOpenStatus] = useState(false);
  const [closedRoles, setClosedRoles] = useState(['Backend Developer']);
  const [recruitmentStatusLoading, setRecruitmentStatusLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchRecruitmentStatus = async () => {
      try {
        const baseUrl = getApiBaseUrl();
        const apiUrl = baseUrl.endsWith('/api') ? `${baseUrl}/recruitment/status` : `${baseUrl}/api/recruitment/status`;

        const res = await fetch(apiUrl);
        if (res && res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();
            if (isMounted) {
              if (data && data.success && typeof data.recruitmentOpenStatus === 'boolean') {
                setRecruitmentOpenStatus(data.recruitmentOpenStatus);
              } else {
                setRecruitmentOpenStatus(false);
              }
              if (data && Array.isArray(data.closedRoles)) {
                setClosedRoles(data.closedRoles);
              }
            }
            return;
          }
        }
        // Non-OK response fallback: keep applications closed
        if (isMounted) {
          setRecruitmentOpenStatus(false);
        }
      } catch (err) {
        console.warn('Backend disconnected or status check failed. Defaulting to closed state:', err);
        if (isMounted) {
          setRecruitmentOpenStatus(false);
        }
      } finally {
        if (isMounted) setRecruitmentStatusLoading(false);
      }
    };

    fetchRecruitmentStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Storage blocked: the intro simply plays again next load.
    }
    setShowIntro(false);
    setIntroCompleted(true);
  };

  const handleReplayIntro = () => {
    setIntroCompleted(false);
    setShowIntro(true);
  };

  // Browser back/forward navigation support
  useEffect(() => {
    const handlePopState = () => {
      const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      if (rawPath === '' || rawPath === 'home') {
        setActivePage('home');
        return;
      }
      if (rawPath === 'recruitment/apply' || rawPath === 'apply') {
        setActivePage('recruitment/apply');
        return;
      }
      if (rawPath === 'all-events' || rawPath === 'events/all') {
        setActivePage('all-events');
        return;
      }
      const validPages = ['home', 'events', 'team', 'recruitment', 'contact', 'recruitment/apply', 'all-events'];
      const page = validPages.includes(rawPath) ? rawPath : 'not-found';
      setActivePage(page);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamic SEO metadata per route for enhanced search engine ranking and social cards
  useEffect(() => {
    if (PAGE_TITLES[activePage]) {
      document.title = PAGE_TITLES[activePage];
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && PAGE_DESCRIPTIONS[activePage]) {
      metaDesc.setAttribute('content', PAGE_DESCRIPTIONS[activePage]);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && PAGE_TITLES[activePage]) {
      ogTitle.setAttribute('content', PAGE_TITLES[activePage]);
    }

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && PAGE_DESCRIPTIONS[activePage]) {
      ogDesc.setAttribute('content', PAGE_DESCRIPTIONS[activePage]);
    }

    // Each route must point search engines at itself, not at the home page.
    const url = `https://celestius.in/${activePage === 'home' ? '' : activePage}`;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);

    // Keep the 404 page and the closed application form out of search results.
    const hidden = activePage === 'not-found' || activePage === 'recruitment/apply';
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute('content', hidden ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1');
  }, [activePage]);

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handlePageChange = (newPage) => {
    setActivePage(newPage);
    let targetPath = '/';
    if (newPage === 'home') targetPath = '/';
    else if (newPage === 'recruitment/apply') targetPath = '/recruitment/apply';
    else if (newPage === 'all-events') targetPath = '/all-events';
    else targetPath = `/${newPage}`;

    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo(0, 0);
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      data-festive={festive || undefined}
      className="relative min-h-screen flex flex-col bg-[#060608] text-zinc-100 antialiased selection:bg-[#FFCC00] selection:text-black overflow-x-hidden font-sans"
    >
      {/* Intro Boot Animation featuring Athena & Hephaestus */}
      {showIntro && activePage !== 'not-found' && (
        <IntroAnimation onComplete={handleIntroComplete} />
      )}

      {/* Minimal Animated Dynamic Celestial Background (Common across all pages) */}
      <DynamicBackground mousePos={mousePos} />
      {festive && <Snowfall />}
      {festive && introCompleted && <SettledSnow />}

      {/* Floating Nothing OS Navbar with Mechanical Holder */}
      <Navbar 
        activePage={
          activePage === 'recruitment/apply' 
            ? 'recruitment' 
            : (activePage === 'all-events' ? 'events' : activePage)
        } 
        setActivePage={handlePageChange} 
        introCompleted={introCompleted}
      />

      {/* Main Page Container: Instant render for 404, Suspense for lazy pages */}
      <main key={activePage} className="relative z-10 flex-1 w-full animate-page-enter pb-16 md:pb-0">
        {activePage === 'not-found' ? (
          <NotFound setActivePage={handlePageChange} festive={festive} />
        ) : (
          <Suspense fallback={<CircularLoader />}>
            {activePage === 'home' && (
              <Home 
                setActivePage={handlePageChange} 
                setSelectedEvent={setSelectedEvent} 
                introCompleted={introCompleted}
                recruitmentOpenStatus={recruitmentOpenStatus}
              />
            )}
            {activePage === 'events' && (
              <Events 
                setActivePage={handlePageChange}
                introCompleted={introCompleted}
              />
            )}
            {activePage === 'all-events' && (
              <AllEvents 
                setActivePage={handlePageChange}
                introCompleted={introCompleted}
              />
            )}
            {activePage === 'team' && (
              <Team 
                introCompleted={introCompleted} 
                setActivePage={handlePageChange}
              />
            )}
            {activePage === 'recruitment' && (
              <Recruitment 
                introCompleted={introCompleted} 
                setActivePage={handlePageChange}
                recruitmentOpenStatus={recruitmentOpenStatus}
                closedRoles={closedRoles}
                recruitmentStatusLoading={recruitmentStatusLoading}
              />
            )}
            {activePage === 'recruitment/apply' && (
              <RecruitmentApply 
                introCompleted={introCompleted} 
                setActivePage={handlePageChange}
                recruitmentOpenStatus={recruitmentOpenStatus}
                closedRoles={closedRoles}
                recruitmentStatusLoading={recruitmentStatusLoading}
              />
            )}
            {activePage === 'contact' && (
              <Contact introCompleted={introCompleted} />
            )}
          </Suspense>
        )}
      </main>

      {/* Event Details Modal */}
      {selectedEvent && (
        <EventModal 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
        />
      )}

      {festive && <SnowScene />}
      {FESTIVE_SEASON && introCompleted && <FestiveToggle on={festive} onToggle={toggleFestive} />}

      {/* Celestius Gold Minimal Footer with Replay Intro trigger */}
      <Footer setActivePage={handlePageChange} onReplayIntro={handleReplayIntro} />

    </div>
  );
}
