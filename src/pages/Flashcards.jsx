import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiFlashlightLine, RiArrowLeftLine, RiArrowRightLine,
  RiRestartLine, RiCheckLine, RiCloseLine,
  RiShuffle3Line, RiTimeLine,
} from 'react-icons/ri';
import { useNoteStore } from '../store';
import styles from './Flashcards.module.css';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Flashcards() {
  const { notes } = useNoteStore();

  const allCards = useMemo(() => {
    return notes.flatMap((note) =>
      (note.flashcards || []).map((fc) => ({
        ...fc,
        noteTitle: note.title,
        noteId: note.id,
      }))
    );
  }, [notes]);

  const [mode, setMode]           = useState('select'); // select | study | result
  const [selectedNotes, setSelected] = useState([]);
  const [cards, setCards]         = useState([]);
  const [index, setIndex]         = useState(0);
  const [revealed, setRevealed]   = useState(false);
  const [correct, setCorrect]     = useState(0);
  const [wrong, setWrong]         = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);

  const noteOptions = notes.filter((n) => n.flashcards?.length > 0);

  const startStudy = () => {
    const sourceNotes = selectedNotes.length === 0 ? notes : notes.filter((n) => selectedNotes.includes(n.id));
    let c = sourceNotes.flatMap((n) => (n.flashcards || []).map((fc) => ({ ...fc, noteTitle: n.title })));
    if (isShuffled) c = shuffle(c);
    setCards(c);
    setIndex(0);
    setCorrect(0);
    setWrong(0);
    setRevealed(false);
    setMode('study');
  };

  const handleAnswer = (isCorrect) => {
    if (isCorrect) setCorrect((c) => c + 1);
    else setWrong((w) => w + 1);

    if (index + 1 >= cards.length) {
      setMode('result');
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  };

  const toggleNote = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  if (allCards.length === 0) {
    return (
      <div className={styles.emptyPage}>
        <RiFlashlightLine className={styles.emptyIcon} />
        <h2>Flashcard yok</h2>
        <p>Not oluşturduğunda buraya flashcard'lar gelecek.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Select Mode */}
      {mode === 'select' && (
        <motion.div
          className={styles.selectMode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className={styles.selectHeader}>
            <h1 className={styles.title}><RiFlashlightLine /> Flashcard Çalışması</h1>
            <p className={styles.sub}>Çalışmak istediğin notları seç</p>
          </div>

          <div className={styles.noteGrid}>
            {noteOptions.map((note) => {
              const active = selectedNotes.includes(note.id);
              return (
                <motion.button
                  key={note.id}
                  className={`${styles.noteChip} ${active ? styles.chipActive : ''}`}
                  onClick={() => toggleNote(note.id)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div className={styles.chipTop}>
                    <span className={styles.chipTitle}>{note.title}</span>
                    {active && <RiCheckLine className={styles.chipCheck} />}
                  </div>
                  <span className={styles.chipCount}>{note.flashcards?.length} kart</span>
                </motion.button>
              );
            })}
          </div>

          <div className={styles.startOptions}>
            <label className={styles.shuffleLabel}>
              <input
                type="checkbox"
                checked={isShuffled}
                onChange={(e) => setIsShuffled(e.target.checked)}
              />
              <RiShuffle3Line /> Karıştır
            </label>
            <div className={styles.totalCount}>
              {selectedNotes.length === 0
                ? `Tüm kartlar: ${allCards.length}`
                : `Seçilen: ${notes.filter((n) => selectedNotes.includes(n.id)).reduce((a, n) => a + (n.flashcards?.length || 0), 0)} kart`}
            </div>
            <button className={styles.startBtn} onClick={startStudy}>
              Başla <RiArrowRightLine />
            </button>
          </div>
        </motion.div>
      )}

      {/* Study Mode */}
      {mode === 'study' && cards.length > 0 && (
        <div className={styles.studyMode}>
          {/* Progress */}
          <div className={styles.progress}>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${((index) / cards.length) * 100}%` }}
              />
            </div>
            <span className={styles.progressText}>{index + 1} / {cards.length}</span>
          </div>

          {/* Scores */}
          <div className={styles.scores}>
            <span className={styles.scoreCorrect}><RiCheckLine /> {correct}</span>
            <span className={styles.scoreWrong}><RiCloseLine /> {wrong}</span>
          </div>

          {/* Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              className={styles.card}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.cardMeta}>
                <span className={styles.cardNote}>{cards[index].noteTitle}</span>
                <span className={`${styles.cardDiff} ${styles[cards[index].difficulty]}`}>
                  {cards[index].difficulty === 'easy' ? 'Kolay' : cards[index].difficulty === 'hard' ? 'Zor' : 'Orta'}
                </span>
              </div>

              <div className={styles.question}>{cards[index].question}</div>

              {cards[index].hint && !revealed && (
                <div className={styles.hint}>💡 {cards[index].hint}</div>
              )}

              <AnimatePresence>
                {revealed && (
                  <motion.div
                    className={styles.answer}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <div className={styles.answerLabel}>Cevap</div>
                    {cards[index].answer}
                  </motion.div>
                )}
              </AnimatePresence>

              {!revealed ? (
                <button className={styles.revealBtn} onClick={() => setRevealed(true)}>
                  Cevabı Göster
                </button>
              ) : (
                <div className={styles.answerBtns}>
                  <button className={styles.wrongBtn} onClick={() => handleAnswer(false)}>
                    <RiCloseLine /> Yanlış
                  </button>
                  <button className={styles.correctBtn} onClick={() => handleAnswer(true)}>
                    <RiCheckLine /> Doğru
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <button className={styles.quitBtn} onClick={() => setMode('select')}>
            Çıkış
          </button>
        </div>
      )}

      {/* Result Mode */}
      {mode === 'result' && (
        <motion.div
          className={styles.resultMode}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className={styles.resultEmoji}>
            {correct / cards.length >= 0.8 ? '🎉' : correct / cards.length >= 0.5 ? '👍' : '📚'}
          </div>
          <h2 className={styles.resultTitle}>Çalışma Tamamlandı!</h2>
          <div className={styles.resultStats}>
            <div className={styles.resultStat}>
              <span className={styles.statNum} style={{ color: 'var(--green)' }}>{correct}</span>
              <span>Doğru</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.statNum} style={{ color: 'var(--red)' }}>{wrong}</span>
              <span>Yanlış</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.statNum} style={{ color: 'var(--accent)' }}>
                {Math.round((correct / cards.length) * 100)}%
              </span>
              <span>Başarı</span>
            </div>
          </div>
          <div className={styles.resultBtns}>
            <button className={styles.restartBtn} onClick={startStudy}>
              <RiRestartLine /> Tekrar
            </button>
            <button className={styles.backBtn} onClick={() => setMode('select')}>
              Kart Seç
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
