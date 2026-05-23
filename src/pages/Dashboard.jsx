import React from 'react';
import { motion } from 'framer-motion';
import {
  RiFileTextLine, RiFlashlightLine, RiStarLine,
  RiTimeLine, RiMagicLine, RiArrowRightLine,
  RiFireLine, RiBookOpenLine,
} from 'react-icons/ri';
import { useNoteStore, useUIStore, useSubjectStore } from '../store';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import styles from './Dashboard.module.css';

const stagger = {
  container: { transition: { staggerChildren: 0.06 } },
  item: {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Dashboard() {
  const { notes, getFavorites } = useNoteStore();
  const { subjects } = useSubjectStore();
  const { setActiveView, setActiveNoteId } = useUIStore();

  const totalFlashcards = notes.reduce((a, n) => a + (n.flashcards?.length || 0), 0);
  const totalConcepts   = notes.reduce((a, n) => a + (n.concepts?.length || 0), 0);
  const favorites       = getFavorites();
  const recentNotes     = [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);

  const todayNotes = notes.filter((n) => {
    const d = new Date(n.createdAt);
    return d.toDateString() === new Date().toDateString();
  });

  const STAT_CARDS = [
    { label: 'Toplam Not',   value: notes.length,         icon: RiFileTextLine,  color: 'accent' },
    { label: 'Flashcard',    value: totalFlashcards,       icon: RiFlashlightLine,color: 'blue'   },
    { label: 'Kavram',       value: totalConcepts,         icon: RiBookOpenLine,  color: 'green'  },
    { label: 'Favori',       value: favorites.length,      icon: RiStarLine,      color: 'orange' },
    { label: 'Bugün',        value: todayNotes.length,     icon: RiFireLine,      color: 'red'    },
    { label: 'Ders',         value: subjects.length,       icon: RiTimeLine,      color: 'purple' },
  ];

  return (
    <div className={styles.page}>
      {/* Header */}
      <motion.div
        className={styles.hero}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className={styles.heroTitle}>
            Hoş geldin 👋
          </h1>
          <p className={styles.heroSub}>
            {notes.length === 0
              ? 'İlk notunu oluşturmaya hazır mısın?'
              : `${notes.length} notun, ${totalFlashcards} flashcard'ın hazır.`}
          </p>
        </div>
        <button
          className={styles.ctaBtn}
          onClick={() => setActiveView('analyze')}
        >
          <RiMagicLine /> Not Al
          <RiArrowRightLine className={styles.arrow} />
        </button>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        className={styles.statsGrid}
        initial="initial"
        animate="animate"
        variants={{ animate: { transition: { staggerChildren: 0.07 } } }}
      >
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              className={styles.statCard}
              variants={stagger.item}
              whileHover={{ y: -2, transition: { duration: 0.15 } }}
            >
              <div className={`${styles.statIcon} ${styles[card.color]}`}>
                <Icon />
              </div>
              <div className={styles.statValue}>{card.value}</div>
              <div className={styles.statLabel}>{card.label}</div>
            </motion.div>
          );
        })}
      </motion.div>

      <div className={styles.twoCol}>
        {/* Recent Notes */}
        <motion.div
          className={styles.section}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Son Notlar</h2>
            <button
              className={styles.sectionLink}
              onClick={() => setActiveView('notes')}
            >
              Tümü <RiArrowRightLine />
            </button>
          </div>

          {recentNotes.length === 0 ? (
            <div className={styles.empty}>
              <RiFileTextLine className={styles.emptyIcon} />
              <p>Henüz not yok. İlk notunu oluştur!</p>
              <button
                className={styles.emptyBtn}
                onClick={() => setActiveView('analyze')}
              >
                <RiMagicLine /> Not Al
              </button>
            </div>
          ) : (
            <div className={styles.noteList}>
              {recentNotes.map((note, i) => (
                <motion.button
                  key={note.id}
                  className={styles.noteCard}
                  onClick={() => { setActiveNoteId(note.id); setActiveView('notes'); }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05 }}
                  whileHover={{ x: 4 }}
                >
                  <div className={styles.noteCardLeft}>
                    <div className={styles.noteCardTitle}>{note.title}</div>
                    <div className={styles.noteCardMeta}>
                      <span>{note.flashcards?.length || 0} kart</span>
                      <span>·</span>
                      <span>{note.concepts?.length || 0} kavram</span>
                      <span>·</span>
                      <span>
                        {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true, locale: tr })}
                      </span>
                    </div>
                  </div>
                  {note.isFavorite && <RiStarLine className={styles.favIcon} />}
                  <RiArrowRightLine className={styles.chevron} />
                </motion.button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Subjects */}
        <motion.div
          className={styles.section}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Dersler</h2>
          </div>

          {subjects.length === 0 ? (
            <div className={styles.empty}>
              <RiBookOpenLine className={styles.emptyIcon} />
              <p>Ders eklemek için Ayarlar'a git.</p>
            </div>
          ) : (
            <div className={styles.subjectGrid}>
              {subjects.map((sub, i) => {
                const count = notes.filter((n) => n.subjectId === sub.id).length;
                return (
                  <motion.div
                    key={sub.id}
                    className={styles.subjectCard}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.35 + i * 0.06 }}
                    style={{ '--subject-color': sub.color }}
                  >
                    <div className={styles.subjectIcon}>{sub.icon}</div>
                    <div className={styles.subjectName}>{sub.name}</div>
                    <div className={styles.subjectCount}>{count} not</div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
