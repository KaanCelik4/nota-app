import React from 'react';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Dashboard   from './pages/Dashboard';
import Analyze     from './pages/Analyze';
import Notes       from './pages/Notes';
import Flashcards  from './pages/Flashcards';
import Favorites   from './pages/Favorites';
import Settings    from './pages/Settings';
import { useUIStore } from './store';
import './styles/globals.css';

const PAGE_MAP = {
  dashboard:  Dashboard,
  analyze:    Analyze,
  notes:      Notes,
  flashcards: Flashcards,
  favorites:  Favorites,
  settings:   Settings,
};

export default function App() {
  const { activeView, sidebarOpen } = useUIStore();
  const PageComponent = PAGE_MAP[activeView] || Dashboard;

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: 'var(--bg-base)',
      }}
    >
      <Sidebar />

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          marginLeft: sidebarOpen ? '260px' : '64px',
          transition: 'margin-left 0.3s cubic-bezier(0.16,1,0.3,1)',
          overflow: 'auto',
          minHeight: '100vh',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ minHeight: '100vh' }}
          >
            <PageComponent />
          </motion.div>
        </AnimatePresence>
      </main>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-default)',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            borderRadius: '10px',
          },
          success: {
            iconTheme: { primary: '#5a9e72', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#c0504a', secondary: '#fff' },
          },
        }}
      />
    </div>
  );
}
