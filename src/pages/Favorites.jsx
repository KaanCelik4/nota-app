import React from 'react';
import { motion } from 'framer-motion';
import { RiStarLine, RiStarFill, RiArrowRightLine } from 'react-icons/ri';
import { useNoteStore, useUIStore } from '../store';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import styles from './Favorites.module.css';

export default function Favorites() {
  const { getFavorites, toggleFavorite } = useNoteStore();
  const { setActiveView, setActiveNoteId } = useUIStore();
  const favorites = getFavorites();

  if (favorites.length === 0) {
    return (
      <div className={styles.empty}>
        <RiStarLine className={styles.emptyIcon} />
        <h2>Favori yok</h2>
        <p>Notlarında yıldız ikonuna tıklayarak favorilere ekleyebilirsin.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}><RiStarFill style={{ color: 'var(--accent)' }} /> Favoriler</h1>
        <p className={styles.sub}>{favorites.length} favori not</p>
      </div>
      <div className={styles.grid}>
        {favorites.map((note, i) => (
          <motion.div
            key={note.id}
            className={styles.card}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>{note.title}</h3>
              <button
                className={styles.starBtn}
                onClick={() => toggleFavorite(note.id)}
              >
                <RiStarFill style={{ color: 'var(--accent)' }} />
              </button>
            </div>
            <p className={styles.cardSummary}>{note.summary?.slice(0, 120)}...</p>
            <div className={styles.cardMeta}>
              <span>{note.flashcards?.length || 0} kart</span>
              <span>·</span>
              <span>{formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true, locale: tr })}</span>
            </div>
            <div className={styles.cardTags}>
              {note.tags?.slice(0, 3).map((t) => (
                <span key={t} className={styles.tag}>{t}</span>
              ))}
            </div>
            <button
              className={styles.viewBtn}
              onClick={() => { setActiveNoteId(note.id); setActiveView('notes'); }}
            >
              Görüntüle <RiArrowRightLine />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
