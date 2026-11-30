import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Volume2,
  Share2,
  Plus,
  Lock,
  Globe,
  Sparkles,
  Award,
  BookOpen,
  Radio,
  Wifi,
  BatteryFull,
  Trash2,
  RotateCcw,
  HelpCircle,
  Pencil,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import {
  INITIAL_CULTURAL_ITEMS,
  MEMORY_CATEGORIES,
  SUPPORTED_LANGUAGES,
  generateVoiceCardArtwork,
} from './data/culturalItems';
import { UI_TEXT, CATEGORY_LABELS } from './data/translations';
import {
  playMemoryVoice,
  playPracticeBeep,
  computePhoneticMatch,
  isSafariBrowser,
  startSpeechListener,
  stopCurrentPlayback,
} from './utils/audioEngine';
import AddMomentModal from './components/AddMomentModal';
import DemoVoiceDrawer from './components/DemoVoiceDrawer';
import ShareCardModal from './components/ShareCardModal';
import SpotlightTour from './components/SpotlightTour';

const STORAGE_KEY = 'mitti_ios_memories_v7';
const LANG_STORAGE_KEY = 'mitti_ui_lang_v1';
const TUTORIAL_SEEN_KEY = 'mitti_spotlight_tour_v1';

export default function App() {
  const [uiLang, setUiLang] = useState(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) || 'en';
    } catch {
      return 'en';
    }
  });
  const t = UI_TEXT[uiLang] || UI_TEXT.en;
  const [mode, setMode] = useState('preserve'); // 'preserve' | 'learn'
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_CULTURAL_ITEMS;
    } catch {
      return INITIAL_CULTURAL_ITEMS;
    }
  });
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [elderLargeText, setElderLargeText] = useState(false);
  const [highlightedId, setHighlightedId] = useState('kanga');
  const [playingId, setPlayingId] = useState(null);
  const [practicingId, setPracticingId] = useState(null);
  const [practiceLang, setPracticeLang] = useState('mr-IN');
  const [practiceResults, setPracticeResults] = useState({});
  const frameRef = useRef(null);
  const practiceRecRef = useRef(null);
  const practiceTimerRef = useRef(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showVoiceDrawer, setShowVoiceDrawer] = useState(false);
  const [showTutorial, setShowTutorial] = useState(() => {
    try {
      return !localStorage.getItem(TUTORIAL_SEEN_KEY);
    } catch {
      return true;
    }
  });
  const [shareItem, setShareItem] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, uiLang);
    } catch {
      // Ignore storage errors
    }
  }, [uiLang]);

  const filteredItems = items.filter((item) => {
    const matchCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const matchLang =
      selectedLanguage === 'All' || item.language === selectedLanguage;
    const matchSaved = !showSavedOnly || Boolean(item.saved);
    return matchCategory && matchLang && matchSaved;
  });

  const uniqueDialectsCount = new Set(items.map((i) => i.language)).size;
  const savedCountTotal = items.filter((i) => i.saved).length;

  const handlePlay = (item, rate) => {
    const key = `${item.id}-${rate}`;
    if (playingId === key) {
      stopCurrentPlayback();
      setPlayingId(null);
      return;
    }
    setPlayingId(key);
    playMemoryVoice(item, rate, () => setPlayingId(null));
  };

  const handleToggleVisibility = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              visibility:
                item.visibility === 'Shared Community'
                  ? 'Family Only'
                  : 'Shared Community',
            }
          : item
      )
    );
  };

  const handleToggleFavorite = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, saved: !item.saved } : item
      )
    );
  };

  const handleToggleVerify = (id) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVerified = !item.verified;
        const baseCount = item.verifiedCount || 0;
        return {
          ...item,
          verified: nextVerified,
          verifiedCount: nextVerified ? baseCount + 1 : Math.max(0, baseCount - 1),
        };
      })
    );
  };

  const stopCardPractice = () => {
    clearTimeout(practiceTimerRef.current);
    try {
      practiceRecRef.current?.stop();
    } catch {
      // ignore
    }
    practiceRecRef.current = null;
    setPracticingId(null);
  };

  const handlePracticeCard = (item) => {
    if (practicingId === item.id) {
      stopCardPractice();
      return;
    }
    stopCardPractice();
    stopCurrentPlayback();
    setPlayingId(null);

    if (isSafariBrowser()) {
      setPracticeResults((prev) => ({
        ...prev,
        [item.id]: {
          spoken: '',
          score: null,
          status: 'error',
          error:
            uiLang === 'mr'
              ? 'Safari मध्ये उच्चार सराव चालत नाही — कृपया Google Chrome वापरा.'
              : 'Safari does not support live pronunciation capture — please open Mitti in Google Chrome.',
        },
      }));
      return;
    }

    setPracticingId(item.id);
    setPracticeResults((prev) => ({
      ...prev,
      [item.id]: { spoken: '', score: null, status: 'listening', error: '' },
    }));

    playPracticeBeep();
    // Wait for beep to finish before opening SpeechRecognition so beep doesn't pollute capture
    practiceTimerRef.current = setTimeout(() => {
      let latestHeard = '';
      const rec = startSpeechListener({
        lang: practiceLang,
        continuous: false,
        onInterim: (liveText) => {
          latestHeard = liveText;
          setPracticeResults((prev) => ({
            ...prev,
            [item.id]: { spoken: liveText, score: null, status: 'listening', error: '' },
          }));
        },
        onFinal: (finalText) => {
          latestHeard = finalText;
          const score = computePhoneticMatch(finalText, item.roman, item.devanagari);
          setPracticeResults((prev) => ({
            ...prev,
            [item.id]: { spoken: finalText, score, status: 'done', error: '' },
          }));
          setPracticingId(null);
        },
        onError: (err) => {
          if (err === 'aborted') return;
          const msg =
            err === 'no-speech'
              ? 'No speech heard — tap Practice and speak clearly.'
              : err === 'not-allowed'
              ? 'Microphone permission blocked in browser.'
              : 'Speech recognition unavailable here — try Google Chrome.';
          setPracticeResults((prev) => ({
            ...prev,
            [item.id]: { spoken: latestHeard, score: null, status: 'error', error: msg },
          }));
          setPracticingId(null);
        },
        onEnd: () => {
          setPracticingId((curr) => (curr === item.id ? null : curr));
          if (latestHeard) {
            setPracticeResults((prev) => {
              const existing = prev[item.id];
              if (existing?.score !== null) return prev;
              const score = computePhoneticMatch(latestHeard, item.roman, item.devanagari);
              return {
                ...prev,
                [item.id]: { spoken: latestHeard, score, status: 'done', error: '' },
              };
            });
          }
        },
      });
      practiceRecRef.current = rec;
    }, 280);
  };

  const handleAddItem = (newItem) => {
    setItems((prev) => [{ verified: false, verifiedCount: 0, saved: false, ...newItem }, ...prev]);
    setSelectedCategory('All');
    setSelectedLanguage('All');
    setShowSavedOnly(false);
    setHighlightedId(newItem.id);
  };

  const handleUpdateItem = (updatedItem) => {
    setItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
    setHighlightedId(updatedItem.id);
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (highlightedId === id) setHighlightedId(null);
  };

  const handleResetSamples = () => {
    setItems(INITIAL_CULTURAL_ITEMS);
    setSelectedCategory('All');
    setSelectedLanguage('All');
    setShowSavedOnly(false);
    setHighlightedId('kanga');
    setPracticeResults({});
  };

  const handlePreserveTranscript = ({
    spokenText,
    audioUrl = null,
    imageUrl = null,
    language = 'Ahirani',
    category = 'Dialect Word',
  }) => {
    const cleanText = (spokenText || '').trim();
    const words = cleanText.split(/\s+/).filter(Boolean);
    const shortTitle =
      words.length > 4
        ? `${words.slice(0, 4).join(' ')}...`
        : cleanText || 'Voice Memory';

    const newItem = {
      id: `voice-${Date.now()}`,
      language,
      category,
      devanagari: shortTitle,
      roman: `${language} Voice Card`,
      meaning: cleanText || `Recorded in ${language} via Voice Studio.`,
      elderQuote: cleanText,
      elderQuoteRoman: cleanText,
      proverb: '',
      speaker: 'My Voice Recording',
      visibility: 'Shared Community',
      imageUrl: imageUrl || generateVoiceCardArtwork(shortTitle, language),
      keywords: [language.toLowerCase(), ...words.map((w) => w.toLowerCase())],
      audioUrl,
      verified: false,
      verifiedCount: 0,
      saved: false,
    };
    setItems((prev) => [newItem, ...prev]);
    setSelectedCategory('All');
    setSelectedLanguage('All');
    setShowSavedOnly(false);
    setHighlightedId(newItem.id);
  };

  return (
    <div className="viewport-shell">
      <div ref={frameRef} className={`iphone-frame ${elderLargeText ? 'elder-large' : ''}`}>
        {/* iOS Status Bar + Dynamic Island */}
        <div className="ios-status-bar">
          <span>9:41</span>
          <div className="dynamic-island" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Wifi size={14} />
            <BatteryFull size={16} />
          </div>
        </div>

        {/* iOS Large Navigation Header */}
        <header className="ios-header">
          <div className="ios-title-row">
            <div>
              <h1 className="ios-large-title">
                Mitti <span style={{ fontWeight: 500, color: 'var(--accent-mitti)' }}>माती</span>
              </h1>
              <div className="ios-header-meta">
                {items.length} {t.statsMemories} · {uniqueDialectsCount} {t.statsDialects}
              </div>
            </div>
            <div className="ios-header-actions">
              <button
                type="button"
                className={`ios-subtitle-pill ${elderLargeText ? 'active-dark' : 'neutral'}`}
                onClick={() => setElderLargeText((v) => !v)}
                title="Elder Accessibility: Toggle Large Text"
              >
                {t.largeText}
              </button>
              <button
                type="button"
                className="ios-subtitle-pill neutral"
                onClick={() => setUiLang((l) => (l === 'en' ? 'mr' : 'en'))}
                title="Switch UI Language (English / मराठी)"
              >
                {t.langLabel}
              </button>
              <button
                type="button"
                className="ios-subtitle-pill"
                onClick={() => setShowTutorial(true)}
              >
                <HelpCircle size={13} /> {t.tutorial}
              </button>
            </div>
          </div>

          {/* iOS Segmented Control */}
          <div id="tour-mode-switch" className="ios-segmented" role="tablist" aria-label="App Mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'preserve'}
              className={`ios-segment-btn ${mode === 'preserve' ? 'active' : ''}`}
              onClick={() => setMode('preserve')}
            >
              <Radio size={14} />
              {t.preserveTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'learn'}
              className={`ios-segment-btn ${mode === 'learn' ? 'active' : ''}`}
              onClick={() => setMode('learn')}
            >
              <BookOpen size={14} />
              {t.learnTab}
            </button>
          </div>
        </header>

        {/* Scrollable Living Memory Feed */}
        <main className="ios-scroll-body">
          {/* Compact 1-Line Guided Flow Hint */}
          <div className="flow-hint-strip" aria-label="How this mode works">
            <span>
              {mode === 'preserve'
                ? `1. ${t.stepPreserve1} · 2. ${t.stepPreserve2} · 3. ${t.stepPreserve3}`
                : `1. ${t.stepLearn1} · 2. ${t.stepLearn2} · 3. ${t.stepLearn3}`}
            </span>
            {mode === 'learn' ? (
              <button
                type="button"
                className="flow-hint-reset"
                onClick={() => setPracticeLang((l) => (l === 'mr-IN' ? 'en-IN' : 'mr-IN'))}
                title="Switch pronunciation mic language"
              >
                Mic: {practiceLang}
              </button>
            ) : (
              <button
                type="button"
                className="flow-hint-reset"
                onClick={handleResetSamples}
                title="Restore default sample memories"
              >
                <RotateCcw size={12} /> {t.resetSamples}
              </button>
            )}
          </div>

          {/* Unified Filter Toolbar */}
          <div id="tour-filters" className="unified-filter-wrap">
            <div className="dialect-filter-bar" aria-label="Select local language content">
              <select
                className="dialect-select-pill"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Choose local language"
              >
                <option value="All">🌐 {t.allLanguages}</option>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    🗣️ {lang}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={`fav-pill ${showSavedOnly ? 'active' : ''}`}
                onClick={() => setShowSavedOnly((s) => !s)}
              >
                <Heart size={14} fill={showSavedOnly ? '#dc2626' : 'none'} />
                {t.savedOnly} ({savedCountTotal})
              </button>
            </div>

            <div className="chip-row" aria-label="Filter by category">
              {['All', ...MEMORY_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`ios-chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat === 'All' ? t.allCategory : CATEGORY_LABELS[cat]?.[uiLang] || cat}
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 && (
            <div className="memory-card" style={{ padding: 22, textAlign: 'center' }}>
              <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--text-secondary)' }}>
                {t.emptyMsg}
              </p>
              <button
                type="button"
                className="ios-pill-btn btn-primary"
                onClick={handleResetSamples}
              >
                <RotateCcw size={14} /> {t.restoreSamples}
              </button>
            </div>
          )}

          {filteredItems.map((item, idx) => {
            const pResult = practiceResults[item.id];
            const score = pResult?.score ?? null;
            return (
              <article
                key={item.id}
                id={`card-${item.id}`}
                className={`memory-card ${highlightedId === item.id ? 'highlighted' : ''}`}
                onClick={() => setHighlightedId(item.id)}
              >
                <div className="card-media">
                  <img src={item.imageUrl} alt={item.roman} />
                  <span className="card-badge-top-left">
                    {item.language} · {CATEGORY_LABELS[item.category]?.[uiLang] || item.category}
                  </span>
                  <div className="card-overlay-right">
                    <button
                      type="button"
                      className="card-badge-top-right"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleVisibility(item.id);
                      }}
                      title="Toggle Family Only or Shared Community"
                    >
                      {item.visibility === 'Family Only' ? (
                        <Lock size={12} />
                      ) : (
                        <Globe size={12} />
                      )}
                      {item.visibility === 'Family Only' ? t.familyOnly : t.sharedCommunity}
                    </button>
                    <button
                      type="button"
                      className={`card-heart-overlay ${item.saved ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(item.id);
                      }}
                      aria-label="Save to Favorites"
                      title="Save to Favorites"
                    >
                      <Heart size={14} fill={item.saved ? '#dc2626' : 'none'} />
                    </button>
                  </div>
                </div>

                <div className="card-body">
                  <div className="card-title-row">
                    <div>
                      <h2 className="card-devanagari">{item.devanagari}</h2>
                      <div className="card-roman">
                        {item.roman} · <span style={{ color: 'var(--text-tertiary)', fontWeight: 500 }}>{item.speaker}</span>
                      </div>
                    </div>
                    <div className="card-icon-actions">
                      <button
                        type="button"
                        className="card-subtle-icon-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingItem(item);
                        }}
                        aria-label={`Edit ${item.roman}`}
                        title="Edit this memory"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="card-subtle-icon-btn danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteItem(item.id);
                        }}
                        aria-label={`Delete ${item.roman}`}
                        title="Delete this memory"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <p className="card-meaning">
                    {uiLang === 'mr' && item.meaningMr ? item.meaningMr : item.meaning}
                  </p>

                  {/* Live Animated Waveform when Playing */}
                  {(playingId === `${item.id}-1` || playingId === `${item.id}-0.75`) && (
                    <div className="waveform-strip" aria-label="Playing audio waveform">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((bar) => (
                        <span
                          key={bar}
                          className="wave-bar"
                          style={{ animationDelay: `${bar * 60}ms` }}
                        />
                      ))}
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-mitti)', marginLeft: 'auto' }}>
                        {playingId === `${item.id}-0.75` ? '0.75x' : '1.0x'}
                      </span>
                    </div>
                  )}

                  {(item.elderQuote || item.proverb) && (
                    <div className="card-inset-box">
                      {item.elderQuote && (
                        <div>
                          <strong style={{ color: 'var(--accent-mitti)' }}>
                            {item.audioUrl ? `${t.recordedVoiceLabel} ` : `${t.spokenVoiceLabel} `}
                          </strong>
                          “{item.elderQuote}”
                        </div>
                      )}
                      {item.elderQuote && item.proverb && <div className="inset-divider" />}
                      {item.proverb && (
                        <div>
                          <strong>{t.proverbLabel}</strong> {item.proverb}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="card-footer-meta">
                    <button
                      type="button"
                      className={`verify-pill ${item.verified ? '' : 'unverified'}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleVerify(item.id);
                      }}
                      title="Verify authentic dialect pronunciation"
                    >
                      <ShieldCheck size={13} />
                      {item.verified ? t.verifiedLabel : t.verifyDialect} ({item.verifiedCount || 0})
                    </button>
                  </div>

                  <div id={idx === 0 ? 'tour-card-actions' : undefined} className="audio-bar">
                    <button
                      type="button"
                      className="ios-pill-btn btn-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(item, 1.0);
                      }}
                    >
                      <Volume2 size={15} />
                      {playingId === `${item.id}-1` ? t.playing : t.play1x}
                    </button>

                    <button
                      type="button"
                      className="ios-pill-btn btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(item, 0.75);
                      }}
                    >
                      <Volume2 size={15} />
                      {playingId === `${item.id}-0.75` ? t.playingSlow : t.playSlow}
                    </button>

                    {mode === 'learn' ? (
                      <button
                        type="button"
                        className="ios-pill-btn btn-green"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePracticeCard(item);
                        }}
                      >
                        <Mic size={15} />
                        {practicingId === item.id
                          ? t.listening
                          : score
                          ? `${score}% ${t.matchSuffix}`
                          : t.practice}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ios-pill-btn btn-blue"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShareItem(item);
                        }}
                      >
                        <Share2 size={15} />
                        {t.share}
                      </button>
                    )}
                  </div>

                  {mode === 'learn' && pResult && (
                    <div style={{ marginTop: 10 }}>
                      {pResult.status === 'listening' && (
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent-mitti)' }}>
                          🎙️ {pResult.spoken ? `Hearing: “${pResult.spoken}”` : 'Listening... pronounce the word now'}
                        </div>
                      )}
                      {pResult.status === 'error' && (
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>
                          {pResult.error}
                        </div>
                      )}
                      {score !== null && (
                        <div className="match-badge">
                          <Award size={15} />
                          {score}% {t.matchSuffix} — “{pResult.spoken}”
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </main>

        {/* Bottom iOS Action Dock */}
        <nav className="ios-bottom-dock" aria-label="Primary actions">
          <button
            id="tour-add-btn"
            type="button"
            className="dock-side-btn"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={22} />
            <span>{t.addMoment}</span>
          </button>

          <button
            id="tour-mic-fab"
            type="button"
            className="mic-fab"
            onClick={() => setShowVoiceDrawer(true)}
            aria-label={mode === 'preserve' ? t.voiceStudio : t.askVoice}
          >
            <Mic size={30} />
          </button>

          <button
            type="button"
            className="dock-side-btn"
            onClick={() => setShowVoiceDrawer(true)}
          >
            <Sparkles size={20} />
            <span>{mode === 'preserve' ? t.voiceStudio : t.askVoice}</span>
          </button>
          <div className="home-indicator" aria-hidden="true" />
        </nav>

        {/* iOS Bottom Sheet Modals */}
        {showAddModal && (
          <AddMomentModal
            uiLang={uiLang}
            onClose={() => setShowAddModal(false)}
            onSave={handleAddItem}
          />
        )}

        {editingItem && (
          <AddMomentModal
            uiLang={uiLang}
            initialItem={editingItem}
            onClose={() => setEditingItem(null)}
            onSave={handleUpdateItem}
          />
        )}

        {showVoiceDrawer && (
          <DemoVoiceDrawer
            uiLang={uiLang}
            mode={mode}
            items={items}
            onClose={() => setShowVoiceDrawer(false)}
            onSelectResult={(id) => {
              setHighlightedId(id);
              setTimeout(() => {
                document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 80);
            }}
            onAddRecordedWord={handlePreserveTranscript}
          />
        )}

        {shareItem && (
          <ShareCardModal uiLang={uiLang} item={shareItem} onClose={() => setShareItem(null)} />
        )}

        {showTutorial && (
          <SpotlightTour
            uiLang={uiLang}
            containerRef={frameRef}
            onFinish={() => {
              try {
                localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
              } catch {
                // Ignore storage errors
              }
              setShowTutorial(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
