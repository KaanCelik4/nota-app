import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiMagicLine, RiFileUploadLine, RiCloseLine,
  RiCheckLine, RiLoader4Line, RiLightbulbLine,
  RiFlashlightLine, RiTagLine, RiMindMapLine,
  RiSparkling2Line,
} from 'react-icons/ri';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { analyzeText } from '../services/anthropic';
import { useNoteStore, useSettingsStore, useUIStore, useSubjectStore } from '../store';
import styles from './Analyze.module.css';

const OUTPUT_OPTIONS = [
  { id: 'notes',      label: 'Özet Notlar',    icon: RiLightbulbLine,  desc: 'Ana noktaları listele' },
  { id: 'flashcards', label: 'Flashcard\'lar', icon: RiFlashlightLine, desc: 'Soru-cevap kartları' },
  { id: 'concepts',   label: 'Kavramlar',      icon: RiTagLine,        desc: 'Terim & tanımlar' },
  { id: 'mindmap',    label: 'Zihin Haritası', icon: RiMindMapLine,    desc: 'Görsel yapı' },
];

const DIFFICULTY_OPTIONS = [
  { id: 'easy',   label: 'Temel',  desc: 'Lise seviyesi' },
  { id: 'medium', label: 'Orta',   desc: 'Üniversite' },
  { id: 'hard',   label: 'İleri',  desc: 'Uzman' },
];

const EXAMPLE_TEXTS = [
  {
    title: 'Osmoz (Biyoloji)',
    text: 'Osmoz, yarı geçirgen bir zardan suyun yüksek su potansiyelli alandan düşük su potansiyelli alana doğru pasif olarak geçişidir. Bu süreç enerji gerektirmez ve konsantrasyon gradyanına bağlıdır. Turgur basıncı, hücre içi osmotik basınç ile hücre duvarının mekanik direncinin dengelenmesiyle oluşur. Hayvansal hücrelerde osmoz, lizis veya büzülmeye yol açabilir. Bitki hücrelerinde ise hücre duvarı koruyucu bir işlev üstlenir.',
  },
  {
    title: 'Newton\'un Hareket Yasaları (Fizik)',
    text: 'Newton\'un birinci hareket yasasına göre, üzerine net bir kuvvet etki etmeyen bir cisim ya durur ya da sabit hızla düzgün doğrusal hareket yapar. İkinci yasaya göre, bir cisme uygulanan net kuvvet, cismin kütlesi ile ivmesinin çarpımına eşittir (F = ma). Üçüncü yasaya göre ise her etki-tepki çifti, büyüklükçe eşit ve yönce zıt kuvvetlerden oluşur.',
  },
];

export default function Analyze() {
  const [text, setText]               = useState('');
  const [outputs, setOutputs]         = useState(['notes', 'flashcards', 'concepts']);
  const [difficulty, setDifficulty]   = useState('medium');
  const [subjectId, setSubjectId]     = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress]       = useState('');

  const { addNote } = useNoteStore();
  const { subjects } = useSubjectStore();
  const { apiKey }  = useSettingsStore();
  const { setActiveView, setActiveNoteId } = useUIStore();
  const textareaRef = useRef(null);

  // Dropzone for text file upload
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'text/plain': ['.txt'], 'text/markdown': ['.md'] },
    onDrop: async (files) => {
      const file = files[0];
      if (!file) return;
      const content = await file.text();
      setText(content);
      toast.success(`"${file.name}" yüklendi`);
    },
  });

  const toggleOutput = (id) => {
    setOutputs((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((o) => o !== id) : prev) : [...prev, id]
    );
  };

  const handleAnalyze = async () => {
    const trimmed = text.trim();
    if (!trimmed) { toast.error('Lütfen analiz edilecek metin girin.'); return; }
    if (trimmed.length < 80) { toast.error('Metin çok kısa. En az 80 karakter girin.'); return; }

    setIsAnalyzing(true);
    setProgress('Metin yapay zeka ile analiz ediliyor...');

    try {
      setProgress('Claude API\'ye bağlanılıyor...');
      const result = await analyzeText(trimmed, { difficulty, outputs, apiKey });

      setProgress('Notlar kaydediliyor...');
      const noteId = addNote({
        title:      result.title || 'Yeni Not',
        rawText:    trimmed,
        summary:    result.summary,
        keyPoints:  result.keyPoints || [],
        flashcards: result.flashcards || [],
        concepts:   result.concepts || [],
        mindmap:    result.mindmap,
        tags:       result.tags || [],
        difficulty: result.difficulty || difficulty,
        subjectId:  subjectId || null,
      });

      toast.success('Not başarıyla oluşturuldu!');
      setActiveNoteId(noteId);
      setActiveView('notes');
      setText('');
    } catch (err) {
      toast.error(err.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsAnalyzing(false);
      setProgress('');
    }
  };

  const charCount = text.length;

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className={styles.title}>
            <RiSparkling2Line className={styles.titleIcon} />
            Not Al
          </h1>
          <p className={styles.subtitle}>Ders içeriğini yapıştır, yapay zeka akıllı notlar oluştursun.</p>
        </div>
      </motion.div>

      <div className={styles.layout}>
        {/* Left: Input */}
        <motion.div
          className={styles.inputSection}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Text Area */}
          <div
            {...getRootProps()}
            className={`${styles.dropzone} ${isDragActive ? styles.dragActive : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <input {...getInputProps()} />
            {isDragActive && (
              <div className={styles.dragOverlay}>
                <RiFileUploadLine />
                <span>Dosyayı bırak</span>
              </div>
            )}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ders notlarını, kitap bölümünü veya herhangi bir eğitim içeriğini buraya yapıştır...

.txt veya .md dosyası sürükle-bırak da yapabilirsin."
              className={styles.textarea}
              disabled={isAnalyzing}
            />
          </div>

          {/* Char count & examples */}
          <div className={styles.textMeta}>
            <div className={styles.examples}>
              {EXAMPLE_TEXTS.map((ex) => (
                <button
                  key={ex.title}
                  className={styles.exampleBtn}
                  onClick={() => setText(ex.text)}
                  disabled={isAnalyzing}
                >
                  {ex.title}
                </button>
              ))}
            </div>
            <span className={`${styles.charCount} ${charCount > 8000 ? styles.warn : ''}`}>
              {charCount.toLocaleString('tr')} karakter
            </span>
          </div>

          {/* Analyze Button */}
          <button
            className={styles.analyzeBtn}
            onClick={handleAnalyze}
            disabled={isAnalyzing || !text.trim()}
          >
            {isAnalyzing ? (
              <>
                <RiLoader4Line className={styles.spinner} />
                {progress || 'Analiz ediliyor...'}
              </>
            ) : (
              <>
                <RiMagicLine />
                Not Al
              </>
            )}
          </button>
        </motion.div>

        {/* Right: Options */}
        <motion.div
          className={styles.optionsSection}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
        >
          {/* Output types */}
          <div className={styles.optGroup}>
            <div className={styles.optLabel}>Çıktı Türleri</div>
            <div className={styles.optGrid}>
              {OUTPUT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = outputs.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    className={`${styles.optCard} ${active ? styles.optActive : ''}`}
                    onClick={() => toggleOutput(opt.id)}
                    disabled={isAnalyzing}
                  >
                    <div className={styles.optCardTop}>
                      <Icon className={styles.optIcon} />
                      {active && <RiCheckLine className={styles.check} />}
                    </div>
                    <div className={styles.optName}>{opt.label}</div>
                    <div className={styles.optDesc}>{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div className={styles.optGroup}>
            <div className={styles.optLabel}>Zorluk Seviyesi</div>
            <div className={styles.diffRow}>
              {DIFFICULTY_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  className={`${styles.diffBtn} ${difficulty === d.id ? styles.diffActive : ''}`}
                  onClick={() => setDifficulty(d.id)}
                  disabled={isAnalyzing}
                >
                  <span>{d.label}</span>
                  <span className={styles.diffDesc}>{d.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          {subjects.length > 0 && (
            <div className={styles.optGroup}>
              <div className={styles.optLabel}>Ders (opsiyonel)</div>
              <select
                className={styles.select}
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                disabled={isAnalyzing}
              >
                <option value="">Ders seçme</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Info card */}
          <div className={styles.infoCard}>
            <RiLightbulbLine className={styles.infoIcon} />
            <div>
              <div className={styles.infoTitle}>İpucu</div>
              <div className={styles.infoText}>
                Daha uzun ve ayrıntılı metinler daha kaliteli notlar üretir. 
                En iyi sonuç için en az 200 karakter metin kullan.
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
