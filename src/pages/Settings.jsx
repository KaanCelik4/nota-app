import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  RiSettings3Line, RiKeyLine, RiAddLine,
  RiDeleteBinLine, RiSaveLine, RiPaletteLine,
  RiDatabaseLine, RiDownloadLine, RiUploadLine,
  RiEyeLine, RiEyeOffLine,
} from 'react-icons/ri';
import toast from 'react-hot-toast';
import { useSettingsStore, useSubjectStore, useNoteStore } from '../store';
import styles from './Settings.module.css';

const SUBJECT_COLORS = [
  '#c8a96e', '#5a9e72', '#5b8dd9', '#9b72c8',
  '#d4854a', '#c0504a', '#4a9b8d', '#8d9b4a',
];

const SUBJECT_ICONS = ['📚', '🔬', '🧮', '📐', '🌍', '💻', '🎨', '📖', '⚗️', '🏛️', '🎵', '🌱'];

export default function Settings() {
  const {
    apiKey, setApiKey, defaultDifficulty, setDefaultDifficulty,
    defaultOutputs, setDefaultOutputs, autoSave, setAutoSave,
  } = useSettingsStore();

  const { subjects, addSubject, deleteSubject } = useSubjectStore();
  const { notes } = useNoteStore();

  const [localKey, setLocalKey]     = useState(apiKey);
  const [showKey, setShowKey]       = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubColor, setNewSubColor] = useState(SUBJECT_COLORS[0]);
  const [newSubIcon, setNewSubIcon]  = useState('📚');

  const saveApiKey = () => {
    setApiKey(localKey.trim());
    toast.success('API anahtarı kaydedildi');
  };

  const handleAddSubject = () => {
    if (!newSubName.trim()) { toast.error('Ders adı girin'); return; }
    addSubject(newSubName.trim(), newSubColor, newSubIcon);
    setNewSubName('');
    toast.success('Ders eklendi');
  };

  const exportData = () => {
    const data = { notes, subjects, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `nota-yedek-${new Date().toLocaleDateString('tr')}.json`;
    a.click();
    toast.success('Veriler dışa aktarıldı');
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        JSON.parse(ev.target.result);
        toast.success('Veriler içe aktarıldı (geliştirme aşamasında)');
      } catch {
        toast.error('Geçersiz dosya');
      }
    };
    reader.readAsText(file);
  };

  const OUTPUT_OPTIONS = [
    { id: 'notes',      label: 'Özet Notlar' },
    { id: 'flashcards', label: 'Flashcard\'lar' },
    { id: 'concepts',   label: 'Kavramlar' },
    { id: 'mindmap',    label: 'Zihin Haritası' },
  ];

  const toggleOutput = (id) => {
    if (defaultOutputs.includes(id)) {
      if (defaultOutputs.length === 1) return;
      setDefaultOutputs(defaultOutputs.filter((o) => o !== id));
    } else {
      setDefaultOutputs([...defaultOutputs, id]);
    }
  };

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={styles.title}><RiSettings3Line /> Ayarlar</h1>
        <p className={styles.sub}>Uygulama yapılandırması ve tercihler</p>
      </motion.div>

      <div className={styles.sections}>
        {/* API Key */}
        <motion.div
          className={styles.section}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div className={styles.sectionHeader}>
            <RiKeyLine className={styles.sectionIcon} />
            <div>
              <div className={styles.sectionTitle}>Anthropic API Anahtarı</div>
              <div className={styles.sectionDesc}>
                <a href="https://console.anthropic.com" target="_blank" rel="noreferrer">
                  console.anthropic.com
                </a>'dan API anahtarını al
              </div>
            </div>
          </div>
          <div className={styles.apiKeyRow}>
            <div className={styles.inputWrap}>
              <input
                type={showKey ? 'text' : 'password'}
                value={localKey}
                onChange={(e) => setLocalKey(e.target.value)}
                placeholder="sk-ant-..."
                className={styles.input}
              />
              <button className={styles.eyeBtn} onClick={() => setShowKey((v) => !v)}>
                {showKey ? <RiEyeOffLine /> : <RiEyeLine />}
              </button>
            </div>
            <button className={styles.saveBtn} onClick={saveApiKey}>
              <RiSaveLine /> Kaydet
            </button>
          </div>
          {!apiKey && (
            <div className={styles.warningBadge}>
              ⚠️ API anahtarı girilmediğinde uygulama çalışmaz. Ücretsiz deneme mevcuttur.
            </div>
          )}
          {apiKey && (
            <div className={styles.successBadge}>✓ API anahtarı kaydedildi</div>
          )}
        </motion.div>

        {/* Default Settings */}
        <motion.div
          className={styles.section}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className={styles.sectionHeader}>
            <RiPaletteLine className={styles.sectionIcon} />
            <div>
              <div className={styles.sectionTitle}>Varsayılan Ayarlar</div>
              <div className={styles.sectionDesc}>Not almada kullanılacak varsayılan seçenekler</div>
            </div>
          </div>

          <div className={styles.settingRow}>
            <div className={styles.settingLabel}>Varsayılan Zorluk</div>
            <div className={styles.diffBtns}>
              {['easy', 'medium', 'hard'].map((d) => (
                <button
                  key={d}
                  className={`${styles.diffBtn} ${defaultDifficulty === d ? styles.diffActive : ''}`}
                  onClick={() => setDefaultDifficulty(d)}
                >
                  {d === 'easy' ? 'Temel' : d === 'medium' ? 'Orta' : 'İleri'}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.settingRow}>
            <div className={styles.settingLabel}>Varsayılan Çıktılar</div>
            <div className={styles.outputBtns}>
              {OUTPUT_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  className={`${styles.outputBtn} ${defaultOutputs.includes(o.id) ? styles.outputActive : ''}`}
                  onClick={() => toggleOutput(o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.settingRow}>
            <div className={styles.settingLabel}>Otomatik Kaydet</div>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>
        </motion.div>

        {/* Subjects */}
        <motion.div
          className={styles.section}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className={styles.sectionHeader}>
            <RiDatabaseLine className={styles.sectionIcon} />
            <div>
              <div className={styles.sectionTitle}>Dersler</div>
              <div className={styles.sectionDesc}>Notlarını organize etmek için ders ekle</div>
            </div>
          </div>

          <div className={styles.addSubject}>
            <input
              type="text"
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddSubject()}
              placeholder="Ders adı..."
              className={styles.input}
            />
            <div className={styles.colorPicker}>
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c}
                  className={`${styles.colorDot} ${newSubColor === c ? styles.colorActive : ''}`}
                  style={{ background: c }}
                  onClick={() => setNewSubColor(c)}
                />
              ))}
            </div>
            <div className={styles.iconPicker}>
              {SUBJECT_ICONS.map((ic) => (
                <button
                  key={ic}
                  className={`${styles.iconBtn} ${newSubIcon === ic ? styles.iconActive : ''}`}
                  onClick={() => setNewSubIcon(ic)}
                >
                  {ic}
                </button>
              ))}
            </div>
            <button className={styles.addBtn} onClick={handleAddSubject}>
              <RiAddLine /> Ekle
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className={styles.noSubjects}>Henüz ders yok. Yukarıdan ekleyebilirsin.</div>
          ) : (
            <div className={styles.subjectList}>
              {subjects.map((sub) => (
                <div key={sub.id} className={styles.subjectItem}>
                  <span className={styles.subjectDot} style={{ background: sub.color }} />
                  <span className={styles.subjectIcon}>{sub.icon}</span>
                  <span className={styles.subjectName}>{sub.name}</span>
                  <span className={styles.subjectNoteCount}>
                    {notes.filter((n) => n.subjectId === sub.id).length} not
                  </span>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => { deleteSubject(sub.id); toast.success('Ders silindi'); }}
                  >
                    <RiDeleteBinLine />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Data */}
        <motion.div
          className={styles.section}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className={styles.sectionHeader}>
            <RiDatabaseLine className={styles.sectionIcon} />
            <div>
              <div className={styles.sectionTitle}>Veri Yönetimi</div>
              <div className={styles.sectionDesc}>Notlarını yedekle veya geri yükle</div>
            </div>
          </div>

          <div className={styles.dataRow}>
            <div className={styles.dataInfo}>
              <span className={styles.dataCount}>{notes.length} not</span>
              <span className={styles.dataSep}>·</span>
              <span className={styles.dataCount}>
                {notes.reduce((a, n) => a + (n.flashcards?.length || 0), 0)} flashcard
              </span>
            </div>
            <div className={styles.dataBtns}>
              <button className={styles.dataBtn} onClick={exportData}>
                <RiDownloadLine /> Dışa Aktar
              </button>
              <label className={styles.dataBtn}>
                <RiUploadLine /> İçe Aktar
                <input type="file" accept=".json" onChange={importData} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
