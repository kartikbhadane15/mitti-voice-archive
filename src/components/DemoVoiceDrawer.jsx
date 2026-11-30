import React, { useState, useRef, useEffect } from 'react';
import { X, Mic, Square, Sparkles, Volume2, Award, Search, Check, Camera } from 'lucide-react';
import { SUPPORTED_LANGUAGES, MEMORY_CATEGORIES } from '../data/culturalItems';
import {
  blobToDataUrl,
  compressImageFile,
  computePhoneticMatch,
  detectMemoryCategory,
  findBestMatchingItem,
  getIndicAsrEndpoint,
  isSafariBrowser,
  listenOnce,
  playMemoryVoice,
  playPracticeBeep,
  startSpeechListener,
  transcribeWithIndicAsr,
} from '../utils/audioEngine';

export default function DemoVoiceDrawer({
  uiLang = 'en',
  mode,
  items,
  onClose,
  onSelectResult,
  onAddRecordedWord,
}) {
  const d =
    uiLang === 'mr'
      ? {
          preserveTitle: 'आवाज जतन स्टुडिओ',
          learnTitle: 'बोलून शोधा आणि सराव करा',
          listening: 'ऐकत आहे... बोलून झाल्यावर थांबवा दाबा.',
          preserveHint: 'माइक दाबा आणि तुमच्या बोलीभाषेत बोला.',
          learnHint: 'माइक दाबा आणि मराठी, हिंग्लिश किंवा इंग्रजीत विचारा.',
          demoPreserve: 'डेमो: अहिराणी बोला (कणगा)',
          demoLearn: 'डेमो: हिंग्लिश प्रश्न विचारा',
          changePhoto: 'फोटो बदला',
          addPhoto: 'फोटो घ्या / जोडा',
          categoryLabel: 'वर्गवारी',
          manual: 'स्वतः निवडलेले',
          auto: 'बोलण्यावरून ओळखलेले',
          liveText: 'ऐकलेला मजकूर',
          capturedText: 'पकडलेला / संपादित करण्यायोग्य मजकूर',
          saveBtn: 'आवाज आठवण जतन करा',
          findBtn: 'जुळणारी आठवण शोधा',
          playAudio: 'आवाज ऐका',
          matchedHeader: 'जुळलेली आठवण',
          normal: '१.०x सामान्य',
          slow: '०.७५x सावकाश',
          repeat: 'पुन्हा बोला',
          listeningShort: 'ऐकत आहे...',
        }
      : {
          preserveTitle: 'Preserve Voice Studio',
          learnTitle: 'Youth Voice Search & Practice',
          listening: 'Listening live... speak now, then tap Stop.',
          preserveHint: 'Tap mic and speak naturally in your dialect.',
          learnHint: 'Tap mic and ask in Hinglish, Marathi, or English.',
          demoPreserve: 'Demo: Speak Ahirani (Kanga)',
          demoLearn: 'Demo: Ask Hinglish Query',
          changePhoto: 'Change Photo',
          addPhoto: 'Take / Add Photo',
          categoryLabel: 'Category',
          manual: 'Manual',
          auto: 'Auto-Detected from Speech',
          liveText: 'LIVE CAPTURED TEXT',
          capturedText: 'CAPTURED / EDITABLE TEXT',
          saveBtn: 'Save Voice Memory',
          findBtn: 'Find Matching Memory',
          playAudio: 'Play Audio',
          matchedHeader: 'MATCHED MEMORY',
          normal: '1.0x Normal',
          slow: '0.75x Slow',
          repeat: 'Repeat',
          listeningShort: 'Listening...',
        };
  const [isListening, setIsListening] = useState(false);
  const [isPracticing, setIsPracticing] = useState(false);
  const [speechLang, setSpeechLang] = useState(mode === 'preserve' ? 'mr-IN' : 'en-IN');
  const [transcript, setTranscript] = useState('');
  const [statusNote, setStatusNote] = useState(() =>
    isSafariBrowser()
      ? uiLang === 'mr'
        ? 'टीप: लाइव्ह बोलणे-ते-मजकूर साठी कृपया Google Chrome वापरा (Safari मर्यादित आहे).'
        : 'Safari does not fully support live Speech-to-Text. Please open this app in Google Chrome for full voice capture (or use Demo below).'
      : ''
  );
  const [sttStatus, setSttStatus] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [selectedLang, setSelectedLang] = useState('Ahirani');
  const [selectedCategory, setSelectedCategory] = useState('Dialect Word');
  const [manualCategory, setManualCategory] = useState(false);
  const [matchedItem, setMatchedItem] = useState(null);
  const [practiceScore, setPracticeScore] = useState(null);
  const [practiceSpoken, setPracticeSpoken] = useState('');

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const transcriptRef = useRef('');
  const isListeningRef = useRef(false);
  const audioUrlRef = useRef(null);
  const stopResolverRef = useRef(null);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    return () => {
      stopAllCapture();
    };
  }, []);

  const stopMeter = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setMicLevel(0);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const startMeter = (stream) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Ignore meter failure
    }
  };

  const stopAllCapture = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    stopMeter();
    isListeningRef.current = false;
    setIsListening(false);

    if (mediaRecorderRef.current?.state === 'recording') {
      return new Promise((resolve) => {
        stopResolverRef.current = resolve;
        mediaRecorderRef.current.stop();
      });
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    return Promise.resolve(audioUrlRef.current);
  };

  const applyLearnQuery = (queryText) => {
    if (!queryText.trim()) return;
    const found = findBestMatchingItem(queryText, items);
    setMatchedItem(found);
    if (found) {
      onSelectResult?.(found.id);
      playMemoryVoice(found, 1.0);
    }
  };

  const startVoiceCapture = async () => {
    setTranscript('');
    transcriptRef.current = '';
    audioUrlRef.current = null;
    setRecordedAudioUrl(null);

    if (isSafariBrowser()) {
      setStatusNote(
        uiLang === 'mr'
          ? 'Safari मध्ये लाइव्ह आवाज-ते-मजकूर चालत नाही — कृपया Google Chrome वापरा (किंवा खालील डेमो बटण वापरा).'
          : 'Safari does not support full live voice capture here — please open this app in Google Chrome (or use Demo / type below).'
      );
      if (mode === 'learn') return;
    } else {
      setStatusNote('');
    }

    // Check secure context (localhost or https required for mic)
    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!isLocalhost && window.location.protocol !== 'https:') {
      setStatusNote('Browsers block the mic on LAN IPs. Open http://localhost:3000/ instead.');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusNote('Microphone API unavailable in this browser. Use Chrome on http://localhost:3000/.');
      return;
    }

    // Start MediaRecorder safely after SpeechRecognition initializes so both capture without conflict
    const startAudioRecorder = async () => {
      if (!isListeningRef.current || mediaRecorderRef.current?.state === 'recording') return;
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!isListeningRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        startMeter(stream);

        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        recorder.onstop = async () => {
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          let finalDataUrl = null;
          if (blob.size > 0) {
            finalDataUrl = await blobToDataUrl(blob);
            audioUrlRef.current = finalDataUrl;
            setRecordedAudioUrl(finalDataUrl);

            // If self-hosted AI4Bharat IndicConformer / Whisper URL is configured, transcribe accurately
            if (getIndicAsrEndpoint()) {
              setStatusNote('Transcribing via AI4Bharat / Whisper ASR...');
              const asr = await transcribeWithIndicAsr(blob, selectedLang);
              if (asr.ok && asr.text) {
                transcriptRef.current = asr.text;
                setTranscript(asr.text);
                if (!manualCategory) {
                  setSelectedCategory(detectMemoryCategory(asr.text));
                }
                setStatusNote('Transcribed via AI4Bharat / Whisper');
              }
            }
          }
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          stopMeter();
          if (stopResolverRef.current) {
            stopResolverRef.current(finalDataUrl);
            stopResolverRef.current = null;
          }
        };
        recorder.start(250);
        mediaRecorderRef.current = recorder;
      } catch {
        // Keep SpeechRecognition running even if MediaRecorder stream fails
      }
    };

    // Helper to launch live SpeechRecognition immediately
    const launchSpeech = () => {
      const prefix = transcriptRef.current.trim();
      setSttStatus('Starting Speech-to-Text...');
      const rec = startSpeechListener({
        lang: speechLang,
        continuous: true,
        onStart: () => {
          setSttStatus(`🟢 Live Speech-to-Text active (${speechLang})`);
          if (mode === 'preserve') {
            setTimeout(() => {
              startAudioRecorder();
            }, 300);
          }
        },
        onInterim: (liveText) => {
          const combined = prefix ? `${prefix} ${liveText}` : liveText;
          transcriptRef.current = combined;
          setTranscript(combined);
          if (mode === 'preserve' && !manualCategory) {
            setSelectedCategory(detectMemoryCategory(combined));
          }
        },
        onFinal: (finalText) => {
          const combined = prefix ? `${prefix} ${finalText}` : finalText;
          transcriptRef.current = combined;
          setTranscript(combined);
          if (mode === 'preserve' && !manualCategory) {
            setSelectedCategory(detectMemoryCategory(combined));
          }
        },
        onError: (err) => {
          if (err === 'unsupported' || err === 'service-not-allowed' || err === 'language-not-supported') {
            isListeningRef.current = false;
            setIsListening(false);
            setStatusNote(
              uiLang === 'mr'
                ? 'या ब्राउझरमध्ये लाइव्ह आवाज-ते-मजकूर उपलब्ध नाही — कृपया Google Chrome वापरा.'
                : 'This browser does not support Web Speech-to-Text. Please open this app in Google Chrome.'
            );
          } else if (err === 'network') {
            isListeningRef.current = false;
            setIsListening(false);
            setStatusNote(
              uiLang === 'mr'
                ? 'Chrome आवाज-ते-मजकूर साठी इंटरनेट आवश्यक आहे.'
                : 'Speech-to-Text needs an active internet connection in Google Chrome.'
            );
          } else if (err === 'not-allowed') {
            isListeningRef.current = false;
            setIsListening(false);
            setStatusNote(
              uiLang === 'mr'
                ? 'मायक्रोफोन परवानगी नाकारली आहे — कृपया Chrome मध्ये Allow करा.'
                : 'Microphone permission denied. Allow mic access in Google Chrome site settings.'
            );
          }
        },
        onEnd: () => {
          // Auto-restart if user is still recording and Chrome timed out the STT session
          if (isListeningRef.current) {
            setTimeout(() => {
              if (isListeningRef.current) launchSpeech();
            }, 150);
          } else if (!transcriptRef.current) {
            setSttStatus((prev) => prev || '🟡 Stopped — no speech text was returned by browser');
          }
        },
      });
      recognitionRef.current = rec;
    };

    isListeningRef.current = true;
    setIsListening(true);
    launchSpeech();
  };

  const stopVoiceCapture = async () => {
    await stopAllCapture();
    const spoken = transcriptRef.current.trim();
    if (mode === 'learn' && spoken) {
      applyLearnQuery(spoken);
    }
  };

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640);
      setPhotoUrl(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = () => setPhotoUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSavePreserve = async () => {
    const finalAudioUrl = await stopAllCapture();
    const text = transcriptRef.current.trim() || transcript.trim() || 'Recorded elder voice memory';
    const category = manualCategory ? selectedCategory : detectMemoryCategory(text);
    onAddRecordedWord?.({
      spokenText: text,
      audioUrl: finalAudioUrl || recordedAudioUrl,
      imageUrl: photoUrl,
      language: selectedLang,
      category,
    });
    onClose?.();
  };

  const runDemoTrigger = () => {
    stopAllCapture();
    if (mode === 'preserve') {
      const demoSpeech =
        'Hyale amchya gavat kanga mhantat. Shetatla jwari-bajri hyatach thevtat.';
      setTranscript(demoSpeech);
      transcriptRef.current = demoSpeech;
      onAddRecordedWord?.({
        spokenText: demoSpeech,
        audioUrl: null,
        imageUrl: photoUrl,
        language: selectedLang,
      });
      onClose?.();
    } else {
      const demoQuery =
        'Grain store karnyasathi bamboo bin la Ahirani madhe kay mhantat?';
      setTranscript(demoQuery);
      transcriptRef.current = demoQuery;
      applyLearnQuery(demoQuery);
    }
  };

  const practiceRecRef = useRef(null);
  const practiceTimerRef = useRef(null);

  const runPronunciationPractice = () => {
    if (!matchedItem) return;
    if (isPracticing) {
      clearTimeout(practiceTimerRef.current);
      try {
        practiceRecRef.current?.stop();
      } catch {
        // ignore
      }
      setIsPracticing(false);
      return;
    }

    setPracticeSpoken('');
    setPracticeScore(null);
    setStatusNote('');
    playPracticeBeep();
    setIsPracticing(true);

    practiceTimerRef.current = setTimeout(() => {
      practiceRecRef.current = listenOnce({
        lang: speechLang,
        onInterim: (live) => {
          setPracticeSpoken(live);
        },
        onResult: (spoken) => {
          setPracticeSpoken(spoken);
          setPracticeScore(computePhoneticMatch(spoken, matchedItem.roman, matchedItem.devanagari));
          setIsPracticing(false);
        },
        onUnavailable: (err) => {
          setIsPracticing(false);
          setStatusNote(
            err === 'no-speech'
              ? 'No speech heard — tap Repeat and pronounce clearly.'
              : 'Could not capture pronunciation — try Google Chrome with mic allowed.'
          );
        },
        onEnd: () => setIsPracticing(false),
      });
    }, 280);
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Voice Assistant">
        <div className="sheet-grabber" />
        <div className="sheet-header">
          <h2 className="sheet-title">
            {mode === 'preserve' ? d.preserveTitle : d.learnTitle}
          </h2>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Speech Language Selector */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
          <button
            type="button"
            className={`ios-chip ${speechLang === 'en-IN' ? 'active' : ''}`}
            onClick={() => setSpeechLang('en-IN')}
          >
            English / Hinglish (en-IN)
          </button>
          <button
            type="button"
            className={`ios-chip ${speechLang === 'mr-IN' ? 'active' : ''}`}
            onClick={() => setSpeechLang('mr-IN')}
          >
            Marathi / Ahirani (mr-IN)
          </button>
        </div>

        <div style={{ textAlign: 'center', padding: '6px 0 12px' }}>
          <button
            type="button"
            className={`drawer-mic-btn ${isListening ? 'recording' : ''}`}
            onClick={isListening ? stopVoiceCapture : startVoiceCapture}
            aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
          >
            {isListening ? <Square size={30} /> : <Mic size={34} />}
          </button>

          {/* Live Mic Level Bar */}
          {isListening && (
            <div style={{ width: 160, height: 6, background: 'rgba(28,25,23,0.1)', borderRadius: 99, margin: '0 auto 10px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.max(10, micLevel)}%`,
                  height: '100%',
                  background: '#dc2626',
                  transition: 'width 80ms linear',
                }}
              />
            </div>
          )}

          <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--text-secondary)' }}>
            {isListening
              ? d.listening
              : mode === 'preserve'
              ? d.preserveHint
              : d.learnHint}
          </p>

          <button type="button" className="ios-pill-btn btn-blue" onClick={runDemoTrigger}>
            <Sparkles size={14} />
            {mode === 'preserve' ? d.demoPreserve : d.demoLearn}
          </button>
        </div>

        {statusNote && (
          <div style={{ fontSize: 12, color: 'var(--accent-mitti)', fontWeight: 600, textAlign: 'center', marginBottom: 8 }}>
            {statusNote}
          </div>
        )}

        {/* Photo Capture & Language Picker in Preserve Mode */}
        {mode === 'preserve' && (
          <div style={{ marginBottom: 12 }}>
            {photoUrl && (
              <div style={{ position: 'relative', marginBottom: 8, borderRadius: 12, overflow: 'hidden', height: 96 }}>
                <img src={photoUrl} alt="Captured memory" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <button
                  type="button"
                  className="sheet-close"
                  style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(28,25,23,0.7)', color: '#fff' }}
                  onClick={() => setPhotoUrl(null)}
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="ios-form-grid" style={{ marginBottom: 8 }}>
              <label className="ios-pill-btn btn-secondary" style={{ height: 40 }}>
                <Camera size={15} />
                {photoUrl ? d.changePhoto : d.addPhoto}
                <input type="file" accept="image/*" capture="environment" hidden onChange={handlePhotoPick} />
              </label>
              <select
                className="ios-select"
                style={{ height: 40, padding: '6px 10px' }}
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                aria-label="Select dialect language"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ios-label">
                {d.categoryLabel} ({manualCategory ? d.manual : d.auto})
              </label>
              <select
                className="ios-select"
                style={{ height: 40, padding: '6px 10px' }}
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setManualCategory(true);
                }}
                aria-label="Memory category"
              >
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Live Editable Transcript / Fallback Input */}
        <div className="ios-field-group">
          <label className="ios-label">
            {isListening ? d.liveText : d.capturedText}
          </label>
          <textarea
            className="ios-textarea"
            style={{ minHeight: 58 }}
            placeholder={
              mode === 'preserve'
                ? 'Your spoken words appear here live (or type/edit)...'
                : 'Your question appears here live (or type e.g. "kanga" or "shev bhaji")...'
            }
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              transcriptRef.current = e.target.value;
            }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {mode === 'preserve' ? (
              <button
                type="button"
                className="ios-pill-btn btn-primary"
                style={{ flex: 1 }}
                disabled={!isListening && !transcript.trim() && !recordedAudioUrl}
                onClick={handleSavePreserve}
              >
                <Check size={15} /> {d.saveBtn}
              </button>
            ) : (
              <button
                type="button"
                className="ios-pill-btn btn-primary"
                style={{ flex: 1 }}
                disabled={!transcript.trim()}
                onClick={() => applyLearnQuery(transcript)}
              >
                <Search size={15} /> {d.findBtn}
              </button>
            )}
            {recordedAudioUrl && (
              <button
                type="button"
                className="ios-pill-btn btn-secondary"
                onClick={() => playMemoryVoice({ audioUrl: recordedAudioUrl, roman: 'Voice' }, 1.0)}
              >
                <Volume2 size={15} /> {d.playAudio}
              </button>
            )}
          </div>
        </div>

        {mode === 'learn' && matchedItem && (
          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 14,
              border: '1px solid var(--separator)',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-mitti)' }}>
              {d.matchedHeader} · {matchedItem.language.toUpperCase()}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, margin: '2px 0 10px' }}>
              {matchedItem.devanagari} · {matchedItem.roman}
            </div>
            <div className="audio-bar" style={{ marginBottom: 10 }}>
              <button
                type="button"
                className="ios-pill-btn btn-primary"
                onClick={() => playMemoryVoice(matchedItem, 1.0)}
              >
                <Volume2 size={14} /> {d.normal}
              </button>
              <button
                type="button"
                className="ios-pill-btn btn-secondary"
                onClick={() => playMemoryVoice(matchedItem, 0.75)}
              >
                <Volume2 size={14} /> {d.slow}
              </button>
              <button
                type="button"
                className="ios-pill-btn btn-green"
                onClick={runPronunciationPractice}
              >
                <Mic size={14} /> {isPracticing ? d.listeningShort : d.repeat}
              </button>
            </div>

            {practiceScore !== null && (
              <div className="match-badge">
                <Award size={16} />
                {practiceScore}% Phonetic Match (“{practiceSpoken}”)
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
