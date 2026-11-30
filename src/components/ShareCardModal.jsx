import React, { useState } from 'react';
import { X, Share2, Copy, Check, Volume2, Download } from 'lucide-react';
import { playMemoryVoice } from '../utils/audioEngine';

export default function ShareCardModal({ uiLang = 'en', item, onClose }) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!item) return null;
  const s =
    uiLang === 'mr'
      ? {
          title: 'सांस्कृतिक आवाज कार्ड',
          listen: 'वडीलधाऱ्यांचा आवाज ऐका',
          copy: 'मजकूर कॉपी करा',
          copied: 'कॉपी झाले!',
          download: 'कार्ड डाउनलोड',
          saved: 'PNG जतन झाले!',
          whatsapp: 'व्हॉट्सअ‍ॅपवर शेअर करा',
          by: 'नोंदवणारे:',
        }
      : {
          title: 'Cultural Voice Card',
          listen: 'Listen to Elder Voice',
          copy: 'Copy Text',
          copied: 'Copied!',
          download: 'Download Card',
          saved: 'Saved PNG!',
          whatsapp: 'Share to WhatsApp',
          by: 'Recorded by',
        };

  const shareMessage = `🌿 *Mitti Cultural Voice Card (${item.language})*\n\n*${item.devanagari} (${item.roman})*\n${item.meaning}\n\n🗣️ _"${item.elderQuoteRoman || item.elderQuote}"_ — ${item.speaker}\n\nPreserve your roots with Mitti (माती).`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const handleDownloadPoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1040;
    const ctx = canvas.getContext('2d');

    // Warm Mitti Card Background
    const grad = ctx.createLinearGradient(0, 0, 900, 1040);
    grad.addColorStop(0, '#FFF8F1');
    grad.addColorStop(1, '#F2E5D5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 1040);

    // Header brand strip
    ctx.fillStyle = '#C85A32';
    ctx.fillRect(0, 0, 900, 92);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Mitti (माती) · Cultural Voice Card', 42, 58);

    // Dialect & Category badge
    ctx.fillStyle = 'rgba(200, 90, 50, 0.14)';
    ctx.fillRect(42, 126, 460, 46);
    ctx.fillStyle = '#C85A32';
    ctx.font = 'bold 24px -apple-system, sans-serif';
    ctx.fillText(`${item.language} · ${item.category}`, 60, 157);

    // Draw card image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(42, 196, 816, 360, 24);
      ctx.clip();
      ctx.drawImage(img, 42, 196, 816, 360);
      ctx.restore();
      drawTextAndSave();
    };
    img.onerror = drawTextAndSave;
    img.src = item.imageUrl;

    function drawTextAndSave() {
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 42px -apple-system, sans-serif';
      ctx.fillText(item.devanagari || item.roman, 42, 622);

      ctx.fillStyle = '#C85A32';
      ctx.font = '600 28px -apple-system, sans-serif';
      ctx.fillText(`${item.roman} · ${item.speaker}`, 42, 668);

      // Wrap meaning text
      ctx.fillStyle = '#44403C';
      ctx.font = '26px -apple-system, sans-serif';
      const words = (item.meaning || '').split(' ');
      let line = '';
      let y = 726;
      for (const word of words) {
        const test = line + word + ' ';
        if (ctx.measureText(test).width > 810) {
          ctx.fillText(line.trim(), 42, y);
          line = word + ' ';
          y += 38;
        } else {
          line = test;
        }
      }
      if (line.trim()) ctx.fillText(line.trim(), 42, y);

      if (item.proverb) {
        ctx.fillStyle = '#7C2D12';
        ctx.font = 'italic 24px -apple-system, sans-serif';
        ctx.fillText(`“${item.proverb.slice(0, 62)}”`, 42, 920);
      }

      ctx.fillStyle = '#78716C';
      ctx.font = '20px -apple-system, sans-serif';
      ctx.fillText('Preserved offline-first with Mitti · Voice-First Cultural Archive', 42, 994);

      const link = document.createElement('a');
      link.download = `mitti-${item.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mitti · ${item.roman}`,
          text: shareMessage,
        });
        return;
      } catch {
        // Fallback to WhatsApp URL
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(shareMessage)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Share Cultural Card">
        <div className="sheet-grabber" />
        <div className="sheet-header">
          <h2 className="sheet-title">{s.title}</h2>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Shareable Card Preview */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid var(--separator)',
            boxShadow: 'var(--shadow-card)',
            marginBottom: 14,
          }}
        >
          <div style={{ height: 140, position: 'relative' }}>
            <img
              src={item.imageUrl}
              alt={item.roman}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <span className="card-badge-top-left">
              {item.language} · {item.category}
            </span>
          </div>
          <div style={{ padding: 14 }}>
            <div style={{ fontSize: 19, fontWeight: 700 }}>{item.devanagari}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-mitti)', marginBottom: 6 }}>
              {item.roman} · {s.by} {item.speaker}
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 10px' }}>
              {uiLang === 'mr' && item.meaningMr ? item.meaningMr : item.meaning}
            </p>
            <button
              type="button"
              className="ios-pill-btn btn-secondary"
              onClick={() => playMemoryVoice(item, 1.0)}
            >
              <Volume2 size={14} /> {s.listen}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <button
            type="button"
            className="ios-pill-btn btn-secondary"
            style={{ justifyContent: 'center', padding: '12px' }}
            onClick={handleCopy}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? s.copied : s.copy}
          </button>
          <button
            type="button"
            className="ios-pill-btn btn-blue"
            style={{ justifyContent: 'center', padding: '12px' }}
            onClick={handleDownloadPoster}
          >
            {downloaded ? <Check size={16} /> : <Download size={16} />}
            {downloaded ? s.saved : s.download}
          </button>
        </div>

        <button
          type="button"
          className="ios-pill-btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '12px', background: '#16a34a' }}
          onClick={handleNativeShare}
        >
          <Share2 size={16} /> {s.whatsapp}
        </button>
      </div>
    </div>
  );
}
