import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiDashboardLine, RiFileTextLine, RiMagicLine,
  RiFlashlightLine, RiSettings3Line, RiMenuFoldLine,
  RiMenuUnfoldLine, RiStarLine, RiSearchLine, RiAddLine,
} from 'react-icons/ri';
import { useUIStore, useNoteStore, useSubjectStore } from '../store';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { id: 'dashboard',  label: 'Genel Bakış',  icon: RiDashboardLine },
  { id: 'analyze',    label: 'Not Al',        icon: RiMagicLine },
  { id: 'notes',      label: 'Notlarım',      icon: RiFileTextLine },
  { id: 'flashcards', label: 'Flashcard',     icon: RiFlashlightLine },
  { id: 'favorites',  label: 'Favoriler',     icon: RiStarLine },
  { id: 'settings',   label: 'Ayarlar',       icon: RiSettings3Line },
];

export default function Sidebar() {
  const { sidebarOpen, activeView, setActiveView, toggleSidebar, setSearchQuery, searchQuery } = useUIStore();
  const { notes } = useNoteStore();
  const { subjects } = useSubjectStore();

  return (
    <AnimatePresence initial={false}>
      <motion.aside
        className={styles.sidebar}
        animate={{ width: sidebarOpen ? 260 : 64 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoMark}>N</div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                className={styles.logoText}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
              >
                Nota
              </motion.span>
            )}
          </AnimatePresence>
          <button className={styles.collapseBtn} onClick={toggleSidebar}>
            {sidebarOpen ? <RiMenuFoldLine /> : <RiMenuUnfoldLine />}
          </button>
        </div>

        {/* Search */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              className={styles.searchWrap}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <RiSearchLine className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Notlarda ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav */}
        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                onClick={() => setActiveView(item.id)}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className={styles.navIcon} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && (
                  <motion.div
                    className={styles.activeIndicator}
                    layoutId="activeNav"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Subjects */}
        <AnimatePresence>
          {sidebarOpen && subjects.length > 0 && (
            <motion.div
              className={styles.subjects}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.sectionLabel}>Dersler</div>
              {subjects.map((sub) => (
                <div key={sub.id} className={styles.subjectItem}>
                  <span className={styles.subjectDot} style={{ background: sub.color }} />
                  <span className={styles.subjectName}>{sub.icon} {sub.name}</span>
                  <span className={styles.subjectCount}>
                    {notes.filter((n) => n.subjectId === sub.id).length}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom stats */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              className={styles.bottomStats}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Toplam Not</span>
                <span className={styles.statValue}>{notes.length}</span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Bugün</span>
                <span className={styles.statValue}>
                  {notes.filter((n) => {
                    const d = new Date(n.createdAt);
                    const today = new Date();
                    return d.toDateString() === today.toDateString();
                  }).length}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </AnimatePresence>
  );
}
