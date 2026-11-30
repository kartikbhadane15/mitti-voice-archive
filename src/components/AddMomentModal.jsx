import React, { useState, useRef } from 'react';
import { X, Mic, Square, Camera, Lock, Globe, Check, Volume2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES, MEMORY_CATEGORIES } from '../data/culturalItems';
import { CATEGORY_LABELS } from '../data/translations';
import { blobToDataUrl, compressImageFile, playMemoryVoice } from '../utils/audioEngine';

const MODAL_TEXT = {
  en: {
    editTitle: 'Edit Living Memory',
    newTitle: 'New Living Memory',
    language: 'Local Language',
    type: 'Memory Type',
    changePhoto: 'Change Photo',
    addPhoto: 'Add Photo',
    stopRec: 'Stop Recording',
    rerecord: 'Re-record',
    recordVoice: 'Record Voice',
    previewVoice: 'Preview Voice',
    wordRoman: 'Word / Title (Roman)',
    wordNative: 'Native Script (Optional)',
    meaningLabel: 'Meaning or Story',
    meaningPlaceholder: 'Describe the memory, recipe steps, or cultural context...',
    proverbLabel: 'Proverb / Mhani (Optional)',
    speakerLabel: 'Speaker',
    privacyLabel: 'Privacy',
    familyOnly: 'Family Only',
    sharedCommunity: 'Shared Community',
    saveChanges: 'Save Changes',
    saveArchive: 'Save to Mitti Archive',
  },
  mr: {
    editTitle: 'नोंद संपादित करा',
    newTitle: 'नवीन जिवंत आठवण',
    language: 'बोलीभाषा',
    type: 'नोंदीचा प्रकार',
    changePhoto: 'फोटो बदला',
    addPhoto: 'फोटो जोडा',
    stopRec: 'रेकॉर्डिंग थांबवा',
    rerecord: 'पुन्हा रेकॉर्ड करा',
    recordVoice: 'आवाज रेकॉर्ड करा',
    previewVoice: 'आवाज ऐका',
    wordRoman: 'शब्द / शीर्षक (इंग्रजीत)',
    wordNative: 'मूळ लिपी (ऐच्छिक)',
    meaningLabel: 'अर्थ किंवा गोष्ट',
    meaningPlaceholder: 'या आठवणीचा अर्थ, पाककृती किंवा गोष्ट लिहा...',
    proverbLabel: 'म्हण (ऐच्छिक)',
    speakerLabel: 'बोलणारी व्यक्ती',
    privacyLabel: 'गोपनीयता',
    familyOnly: 'फक्त कुटुंबासाठी',
    sharedCommunity: 'समुदायासाठी खुले',
    saveChanges: 'बदल जतन करा',
    saveArchive: 'माती संग्रहात जतन करा',
  },
};

export default function AddMomentModal({ uiLang = 'en', initialItem = null, onClose, onSave }) {
  const m = MODAL_TEXT[uiLang] || MODAL_TEXT.en;
  const isEditing = Boolean(initialItem);
  const [language, setLanguage] = useState(initialItem?.language || 'Ahirani');
  const [category, setCategory] = useState(initialItem?.category || 'Dialect Word');
  const [roman, setRoman] = useState(initialItem?.roman || '');
  const [devanagari, setDevanagari] = useState(initialItem?.devanagari || '');
  const [meaning, setMeaning] = useState(initialItem?.meaning || '');
  const [proverb, setProverb] = useState(initialItem?.proverb || '');
  const [speaker, setSpeaker] = useState(initialItem?.speaker || 'Aaji (Home)');
  const [visibility, setVisibility] = useState(initialItem?.visibility || 'Shared Community');
  const [imageUrl, setImageUrl] = useState(initialItem?.imageUrl || null);
  const [audioUrl, setAudioUrl] = useState(initialItem?.audioUrl || null);
  const [isRecording, setIsRecording] = useState(false);
  const [micStatus, setMicStatus] = useState('');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640);
      setImageUrl(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = () => setImageUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    setMicStatus('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const dataUrl = await blobToDataUrl(blob);
        setAudioUrl(dataUrl);
        setMicStatus(uiLang === 'mr' ? 'आवाज जतन झाला' : 'Voice saved locally');
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setMicStatus(uiLang === 'mr' ? 'रेकॉर्डिंग सुरू... थांबवण्यासाठी पुन्हा दाबा' : 'Recording... tap Stop when done');
    } catch {
      setMicStatus(uiLang === 'mr' ? 'माइक परवानगी नाही — TTS आवाज वापरला जाईल' : 'Mic permission blocked — voice will use spoken TTS fallback');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!roman.trim() && !devanagari.trim()) return;
    const fallbackSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="#F3EDE4"/><text x="320" y="150" font-size="72" text-anchor="middle">🎙️</text><text x="320" y="225" font-family="-apple-system,sans-serif" font-size="22" font-weight="700" fill="#57534E" text-anchor="middle">${language} · ${category}</text></svg>`
    )}`;

    onSave({
      id: initialItem?.id || `moment-${Date.now()}`,
      language,
      category,
      devanagari: devanagari.trim() || roman.trim(),
      roman: roman.trim() || devanagari.trim(),
      meaning: meaning.trim() || `Recorded in ${language} by ${speaker}.`,
      elderQuote:
        isEditing && meaning.trim() !== (initialItem?.meaning || '')
          ? meaning.trim()
          : initialItem?.elderQuote || devanagari.trim() || roman.trim(),
      elderQuoteRoman:
        isEditing && meaning.trim() !== (initialItem?.meaning || '')
          ? meaning.trim()
          : initialItem?.elderQuoteRoman || roman.trim(),
      proverb: proverb.trim(),
      speaker: speaker.trim() || 'Family Elder',
      visibility,
      imageUrl: imageUrl || fallbackSvg,
      keywords: [language.toLowerCase(), category.toLowerCase(), roman.toLowerCase()],
      audioUrl,
      verified: initialItem?.verified ?? false,
      verifiedCount: initialItem?.verifiedCount ?? 0,
      saved: initialItem?.saved ?? false,
    });
    onClose();
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={isEditing ? m.editTitle : m.newTitle}>
        <div className="sheet-grabber" />
        <div className="sheet-header">
          <h2 className="sheet-title">{isEditing ? m.editTitle : m.newTitle}</h2>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ios-form-grid">
            <div>
              <label className="ios-label">{m.language}</label>
              <select className="ios-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ios-label">{m.type}</label>
              <select className="ios-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]?.[uiLang] || cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {imageUrl && (
            <div style={{ position: 'relative', marginBottom: 10, borderRadius: 14, overflow: 'hidden', height: 110 }}>
              <img src={imageUrl} alt="Selected moment" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              <button
                type="button"
                className="sheet-close"
                style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(28,25,23,0.7)', color: '#fff' }}
                onClick={() => setImageUrl(null)}
                aria-label="Remove photo"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="ios-field-group" style={{ display: 'flex', gap: 10 }}>
            <label className="ios-pill-btn btn-secondary" style={{ flex: 1 }}>
              <Camera size={16} />
              {imageUrl ? m.changePhoto : m.addPhoto}
              <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
            </label>
            <button
              type="button"
              className={`ios-pill-btn ${isRecording ? 'btn-primary' : 'btn-blue'}`}
              style={{ flex: 1, background: isRecording ? '#dc2626' : undefined, color: isRecording ? '#fff' : undefined }}
              onClick={toggleRecording}
            >
              {isRecording ? <Square size={15} /> : <Mic size={16} />}
              {isRecording ? m.stopRec : audioUrl ? m.rerecord : m.recordVoice}
            </button>
          </div>

          {(micStatus || audioUrl) && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span>{micStatus}</span>
              {audioUrl && (
                <button
                  type="button"
                  className="ios-pill-btn btn-secondary"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => playMemoryVoice({ audioUrl, roman }, 1.0)}
                >
                  <Volume2 size={13} /> {m.previewVoice}
                </button>
              )}
            </div>
          )}

          <div className="ios-field-group">
            <label className="ios-label">{m.wordRoman}</label>
            <input
              className="ios-input"
              placeholder="e.g. Solkadhi / Kanga"
              value={roman}
              onChange={(e) => setRoman(e.target.value)}
              required
            />
          </div>

          <div className="ios-field-group">
            <label className="ios-label">{m.wordNative}</label>
            <input
              className="ios-input"
              placeholder="e.g. सोलकढी / कणगा"
              value={devanagari}
              onChange={(e) => setDevanagari(e.target.value)}
            />
          </div>

          <div className="ios-field-group">
            <label className="ios-label">{m.meaningLabel}</label>
            <textarea
              className="ios-textarea"
              placeholder={m.meaningPlaceholder}
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
            />
          </div>

          <div className="ios-field-group">
            <label className="ios-label">{m.proverbLabel}</label>
            <input
              className="ios-input"
              placeholder="e.g. Kangyat dana, tar gharat mana"
              value={proverb}
              onChange={(e) => setProverb(e.target.value)}
            />
          </div>

          <div className="ios-form-grid" style={{ marginBottom: 14 }}>
            <div>
              <label className="ios-label">{m.speakerLabel}</label>
              <input className="ios-input" value={speaker} onChange={(e) => setSpeaker(e.target.value)} />
            </div>
            <div>
              <label className="ios-label">{m.privacyLabel}</label>
              <button
                type="button"
                className="ios-input"
                style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 600 }}
                onClick={() =>
                  setVisibility((v) => (v === 'Shared Community' ? 'Family Only' : 'Shared Community'))
                }
              >
                {visibility === 'Family Only' ? <Lock size={14} /> : <Globe size={14} />}
                {visibility === 'Family Only' ? m.familyOnly : m.sharedCommunity}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="ios-pill-btn btn-primary"
            style={{ width: '100%', padding: '13px 16px', fontSize: 15 }}
          >
            <Check size={17} /> {isEditing ? m.saveChanges : m.saveArchive}
          </button>
        </form>
      </div>
    </div>
  );
}
