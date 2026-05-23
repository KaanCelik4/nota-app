import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiFileTextLine, RiStarLine, RiStarFill, RiDeleteBinLine,
  RiTagLine, RiFlashlightLine, RiArrowRightLine,
  RiSearchLine, RiFilterLine, RiTimeLine,
  RiLightbulbLine, RiMindMapLine, RiChatLine,
  RiLoader4Line, RiSendPlane2Line, RiCopyLine,
  RiDownloadLine,
} from 'react-icons/ri';
import { useNoteStore, useUIStore, useSettingsStore } from '../store';
import { chatWithNote } from '../services/anthropic';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import toast from 'react-hot-toast';
import styles from './Notes.module.css';

const TABS = [
  { id: 'notes',      label: 'Notlar',       icon: RiLightbulbLine  },
  { id: 'flashcards', label: 'Flashcard',    icon: RiFlashlightLine },
  { id: 'concepts',   label: 'Kavramlar',    icon: RiTagLine        },
  { id: 'mindmap',    label: 'Zihin Haritası', icon: RiMindMapLine  },
  { id: 'chat',       label: 'AI Sohbet',    icon: RiChatLine       },
];

export default function Notes() {
  const { notes, toggleFavorite, deleteNote } = useNoteStore();
  const { activeNoteId, setActiveNoteId, searchQuery } = useUIStore();
  const { apiKey } = useSettingsStore();

  const [filter, setFilter]       = useState('all'); // all | favorites
  const [activeTab, setActiveTab] = useState('notes');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [revealedCards, setRevealedCards] = useState(new Set());

  const filteredNotes = notes
    .filter((n) => filter === 'favorites' ? n.isFavorite : true)
    .filter((n) => !searchQuery || n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.rawText?.toLowerCase().includes(searchQuery.toLowerCase()));

  const activeNote = notes.find((n) => n.id === activeNoteId) || filteredNotes[0];

  const handleDelete = (id) => {
    if (!window.confirm('Bu notu silmek istediğinize emin misiniz?')) return;
    deleteNote(id);
    if (activeNoteId === id) setActiveNoteId(null);
    toast.success('Not silindi');
  };

  const handleChat = async () => {
    if (!chatInput.trim() || !activeNote) return;
    const userMsg = { role: 'user', content: chatInput };
    setChatHistory((h) => [...h, userMsg]);
    setChatInput('');
    setChatLoading(true);
    try {
      const reply = await chatWithNote(activeNote, chatInput, chatHistory, apiKey);
      setChatHistory((h) => [...h, { role: 'assistant', content: reply }]);
    } catch {
      toast.error('Yanıt alınamadı');
    } finally {
      setChatLoading(false);
    }
  };

  const toggleCard = (i) => {
    setRevealedCards((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const copyNote = () => {
    if (!activeNote) return;
    let text = `# ${activeNote.title}\n\n${activeNote.summary}\n\n`;
    if (activeNote.keyPoints?.length) {
      text += '## Ana Noktalar\n';
      activeNote.keyPoints.forEach((k) => (text += `- **${k.heading}**: ${k.detail}\n`));
    }
    navigator.clipboard.writeText(text);
    toast.success('Panoya kopyalandı');
  };

  const downloadNote = () => {
    if (!activeNote) return;
    let md = `# ${activeNote.title}\n\n`;
    md += `## Özet\n${activeNote.summary}\n\n`;
    if (activeNote.keyPoints?.length) {
      md += `## Ana Noktalar\n`;
      activeNote.keyPoints.forEach((k) => (md += `### ${k.heading}\n${k.detail}\n\n`));
    }
    if (activeNote.flashcards?.length) {
      md += `## Flashcard'lar\n`;
      activeNote.flashcards.forEach((f, i) => (md += `**S${i+1}:** ${f.question}\n**C:** ${f.answer}\n\n`));
    }
    if (activeNote.concepts?.length) {
      md += `## Kavramlar\n`;
      activeNote.concepts.forEach((c) => (md += `**${c.term}:** ${c.definition}\n\n`));
    }
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${activeNote.title}.md`;
    a.click();
    toast.success('Not indirildi');
  };

  if (notes.length === 0) {
    return (
      <div className={styles.emptyPage}>
        <RiFileTextLine className={styles.emptyPageIcon} />
        <h2 className={styles.emptyPageTitle}>Henüz not yok</h2>
        <p className={styles.emptyPageSub}>İlk notunu oluşturmak için "Not Al" sayfasına git.</p>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      {/* Note List */}
      <div className={styles.listPanel}>
        <div className={styles.listHeader}>
          <div className={styles.filterRow}>
            <button
              className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
              onClick={() => setFilter('all')}
            >
              Tümü ({notes.length})
            </button>
            <button
              className={`${styles.filterBtn} ${filter === 'favorites' ? styles.active : ''}`}
              onClick={() => setFilter('favorites')}
            >
              <RiStarLine /> Favoriler
            </button>
          </div>
        </div>

        <div className={styles.noteList}>
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <motion.button
                key={note.id}
                className={`${styles.noteItem} ${note.id === activeNote?.id ? styles.noteActive : ''}`}
                onClick={() => { setActiveNoteId(note.id); setActiveTab('notes'); setRevealedCards(new Set()); setChatHistory([]); }}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                layout
              >
                <div className={styles.noteItemTop}>
                  <span className={styles.noteItemTitle}>{note.title}</span>
                  <button
                    className={styles.favBtn}
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(note.id); }}
                  >
                    {note.isFavorite ? <RiStarFill style={{ color: 'var(--accent)' }} /> : <RiStarLine />}
                  </button>
                </div>
                <div className={styles.noteItemMeta}>
                  <span>{note.flashcards?.length || 0} kart</span>
                  <span>·</span>
                  <span>{note.concepts?.length || 0} kavram</span>
                </div>
                <div className={styles.noteItemTime}>
                  {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true, locale: tr })}
                </div>
                {note.tags?.slice(0, 2).map((tag) => (
                  <span key={tag} className={styles.tag}>{tag}</span>
                ))}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Detail Panel */}
      {activeNote && (
        <motion.div
          key={activeNote.id}
          className={styles.detailPanel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {/* Detail Header */}
          <div className={styles.detailHeader}>
            <div>
              <h2 className={styles.detailTitle}>{activeNote.title}</h2>
              <div className={styles.detailMeta}>
                <span>{formatDistanceToNow(new Date(activeNote.createdAt), { addSuffix: true, locale: tr })}</span>
                <span>·</span>
                <span>{activeNote.flashcards?.length || 0} kart</span>
                <span>·</span>
                <span>{activeNote.concepts?.length || 0} kavram</span>
              </div>
            </div>
            <div className={styles.detailActions}>
              <button className={styles.actionBtn} onClick={copyNote} title="Kopyala"><RiCopyLine /></button>
              <button className={styles.actionBtn} onClick={downloadNote} title="İndir"><RiDownloadLine /></button>
              <button
                className={`${styles.actionBtn} ${styles.dangerBtn}`}
                onClick={() => handleDelete(activeNote.id)}
                title="Sil"
              >
                <RiDeleteBinLine />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className={styles.tabContent}>
            {/* Notes Tab */}
            {activeTab === 'notes' && (
              <div className={styles.notesTab}>
                {activeNote.summary && (
                  <div className={styles.summaryCard}>
                    <div className={styles.summaryLabel}>Özet</div>
                    <p className={styles.summaryText}>{activeNote.summary}</p>
                  </div>
                )}
                <div className={styles.keyPoints}>
                  {activeNote.keyPoints?.map((kp, i) => (
                    <motion.div
                      key={i}
                      className={`${styles.keyPoint} ${styles[kp.importance]}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <div className={styles.kpHeading}>{kp.heading}</div>
                      <div className={styles.kpDetail}>{kp.detail}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Flashcards Tab */}
            {activeTab === 'flashcards' && (
              <div className={styles.flashcardsTab}>
                <div className={styles.fcHeader}>
                  {activeNote.flashcards?.length || 0} Flashcard · Cevabı görmek için kartı aç
                </div>
                {activeNote.flashcards?.map((fc, i) => (
                  <div key={i} className={styles.flashcard}>
                    <div className={styles.fcTop}>
                      <span className={styles.fcNum}>#{i + 1}</span>
                      <span className={`${styles.fcDiff} ${styles[fc.difficulty]}`}>
                        {fc.difficulty === 'easy' ? 'Kolay' : fc.difficulty === 'hard' ? 'Zor' : 'Orta'}
                      </span>
                    </div>
                    <div className={styles.fcQuestion}>{fc.question}</div>
                    {fc.hint && <div className={styles.fcHint}>💡 {fc.hint}</div>}
                    <button
                      className={styles.fcToggle}
                      onClick={() => toggleCard(i)}
                    >
                      {revealedCards.has(i) ? 'Gizle' : 'Cevabı Göster'}
                    </button>
                    <AnimatePresence>
                      {revealedCards.has(i) && (
                        <motion.div
                          className={styles.fcAnswer}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          {fc.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            )}

            {/* Concepts Tab */}
            {activeTab === 'concepts' && (
              <div className={styles.conceptsTab}>
                {Object.entries(
                  (activeNote.concepts || []).reduce((acc, c) => {
                    if (!acc[c.category]) acc[c.category] = [];
                    acc[c.category].push(c);
                    return acc;
                  }, {})
                ).map(([cat, items]) => (
                  <div key={cat} className={styles.conceptGroup}>
                    <div className={styles.conceptCat}>{cat}</div>
                    {items.map((c, i) => (
                      <div key={i} className={styles.conceptCard}>
                        <div className={styles.conceptTerm}>{c.term}</div>
                        <div className={styles.conceptDef}>{c.definition}</div>
                        {c.relatedTerms?.length > 0 && (
                          <div className={styles.relatedTerms}>
                            {c.relatedTerms.map((t) => (
                              <span key={t} className={styles.relTag}>{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Mindmap Tab */}
            {activeTab === 'mindmap' && (
              <div className={styles.mindmapTab}>
                {activeNote.mindmap ? (
                  <div className={styles.mindmap}>
                    <div className={styles.mindmapRoot}>{activeNote.mindmap.root}</div>
                    <div className={styles.branches}>
                      {activeNote.mindmap.branches?.map((branch, i) => (
                        <div key={i} className={styles.branch}>
                          <div className={styles.branchLabel}>{branch.label}</div>
                          <div className={styles.branchChildren}>
                            {branch.children?.map((child, j) => (
                              <span key={j} className={styles.branchChild}>{child}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={styles.noData}>Zihin haritası oluşturulmadı.</div>
                )}
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <div className={styles.chatTab}>
                <div className={styles.chatMessages}>
                  {chatHistory.length === 0 && (
                    <div className={styles.chatWelcome}>
                      <RiChatLine />
                      <p>Bu not hakkında soru sorabilirsin.</p>
                    </div>
                  )}
                  {chatHistory.map((msg, i) => (
                    <div
                      key={i}
                      className={`${styles.msg} ${msg.role === 'user' ? styles.userMsg : styles.assistantMsg}`}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className={styles.assistantMsg}>
                      <RiLoader4Line className={styles.spinner} /> Düşünüyor...
                    </div>
                  )}
                </div>
                <div className={styles.chatInput}>
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleChat()}
                    placeholder="Bu konu hakkında bir şey sor..."
                    className={styles.chatInputField}
                    disabled={chatLoading}
                  />
                  <button
                    className={styles.chatSend}
                    onClick={handleChat}
                    disabled={!chatInput.trim() || chatLoading}
                  >
                    <RiSendPlane2Line />
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
