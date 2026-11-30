import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';

const TOUR_STEPS = {
  en: [
    {
      targetId: 'tour-mode-switch',
      title: '1. Switch Mode: Preserve vs. Learn',
      body: 'Use "Preserve (Elder)" to record local language memories without typing. Switch to "Relive & Learn" to ask questions by voice and practice pronunciation.',
    },
    {
      targetId: 'tour-filters',
      title: '2. Pick Any Local Language & Filter',
      body: 'Choose your dialect (Ahirani, Malvani, Konkani, Varhadi, Tulu, etc.), filter by Saved favorites, or browse Dialect Words, Recipes, Folk Songs & Proverbs.',
    },
    {
      targetId: 'tour-card-actions',
      title: '3. Listen, Slow Down & Share',
      body: 'Tap "1.0x Voice" to hear native pronunciation, "0.75x Slow" to hear clearly, "Share" for a WhatsApp PNG card, or "Practice" (in Learn mode) to get scored!',
    },
    {
      targetId: 'tour-add-btn',
      title: '4. Add Photo + Voice + Proverb',
      body: 'Tap "+ Add Moment" to upload a photo, record voice, write proverbs, and pick Family Only or Shared Community privacy.',
    },
    {
      targetId: 'tour-mic-fab',
      title: '5. One-Tap Voice Studio (Zero Typing)',
      body: 'Tap this center Mic button to speak naturally! Mitti records your real voice, converts speech into live text, auto-detects the category, and builds a card.',
    },
  ],
  mr: [
    {
      targetId: 'tour-mode-switch',
      title: '१. मोड बदला: जतन करा किंवा शिका',
      body: 'टाईप न करता बोलीभाषा जतन करण्यासाठी "जतन करा (वडीलधारी)" वापरा. तर बोलून प्रश्न विचारण्यासाठी व सराव करण्यासाठी "ऐका आणि शिका" निवडा.',
    },
    {
      targetId: 'tour-filters',
      title: '२. तुमची बोलीभाषा निवडा',
      body: 'अहिराणी, मालवणी, कोंकणी, वऱ्हाडी, तुलु यांपैकी आवडती बोलीभाषा, जतन केलेले किंवा शब्द, पाककृती, लोकगीते व म्हणी फिल्टर करा.',
    },
    {
      targetId: 'tour-card-actions',
      title: '३. ऐका, सावकाश ऐका व शेअर करा',
      body: '"१.०x आवाज" ने मूळ आवाज ऐका, "०.७५x सावकाश" ने स्पष्ट उच्चार समजा, "शेअर" ने व्हॉट्सअ‍ॅप कार्ड पाठवा किंवा "सराव" ने गुण मिळवा!',
    },
    {
      targetId: 'tour-add-btn',
      title: '४. फोटो + आवाज + म्हण जोडा',
      body: '"नवीन नोंद" दाबून फोटो जोडा, आवाज रेकॉर्ड करा आणि फक्त कुटुंबासाठी किंवा समुदायासाठी खुले निवडा.',
    },
    {
      targetId: 'tour-mic-fab',
      title: '५. एक-टॅप आवाज स्टुडिओ (टाईप न करता)',
      body: 'मध्यभागी असलेला हा माइक दाबा आणि सहज बोला! माती तुमचा खरा आवाज रेकॉर्ड करते, बोललेले शब्द मजकुरात बदलते आणि कार्ड तयार करते.',
    },
  ],
};

export default function SpotlightTour({ uiLang = 'en', containerRef, onFinish }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [box, setBox] = useState(null);

  const steps = TOUR_STEPS[uiLang] || TOUR_STEPS.en;
  const current = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;
  const skipLabel = uiLang === 'mr' ? 'वगळा (Skip)' : 'Skip';
  const backLabel = uiLang === 'mr' ? 'मागे' : 'Back';
  const nextLabel = uiLang === 'mr' ? 'पुढे' : 'Next';
  const doneLabel = uiLang === 'mr' ? 'सुरू करा' : 'Got It!';

  const measureTarget = useCallback(() => {
    const container = containerRef?.current;
    const target = document.getElementById(current.targetId);
    if (!container || !target) {
      setBox(null);
      return;
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const updateRect = () => {
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const pad = 6;
      setBox({
        top: Math.max(8, tRect.top - cRect.top - pad),
        left: Math.max(8, tRect.left - cRect.left - pad),
        width: Math.min(cRect.width - 16, tRect.width + pad * 2),
        height: tRect.height + pad * 2,
        containerHeight: cRect.height,
        containerWidth: cRect.width,
      });
    };

    updateRect();
    const timer = setTimeout(updateRect, 220);
    return () => clearTimeout(timer);
  }, [containerRef, current.targetId]);

  useEffect(() => {
    const cleanup = measureTarget();
    window.addEventListener('resize', measureTarget);
    return () => {
      cleanup?.();
      window.removeEventListener('resize', measureTarget);
    };
  }, [measureTarget]);

  // Place tooltip below the highlight if target is in upper half, else above it
  const showBelow = box ? box.top + box.height / 2 < box.containerHeight * 0.48 : true;
  const tooltipStyle = box
    ? showBelow
      ? { top: Math.min(box.containerHeight - 235, box.top + box.height + 12) }
      : { bottom: Math.min(box.containerHeight - 220, box.containerHeight - box.top + 12) }
    : { top: '34%' };

  return (
    <div className="spotlight-backdrop" role="dialog" aria-modal="true" aria-label="App Walkthrough">
      {/* Cutout Spotlight Ring around Target Element */}
      {box ? (
        <div
          className="spotlight-ring"
          style={{
            top: box.top,
            left: box.left,
            width: box.width,
            height: box.height,
          }}
        />
      ) : (
        <div className="spotlight-dim-fallback" />
      )}

      {/* Floating Coach-Mark Tooltip */}
      <div className="spotlight-tooltip" style={tooltipStyle}>
        <div className="spotlight-tooltip-top">
          <span className="spotlight-step-badge">
            {stepIdx + 1} / {steps.length}
          </span>
          <button type="button" className="spotlight-skip-btn" onClick={onFinish}>
            <X size={13} /> {skipLabel}
          </button>
        </div>

        <h3 className="spotlight-title">{current.title}</h3>
        <p className="spotlight-body">{current.body}</p>

        <div className="spotlight-actions">
          <button
            type="button"
            className="ios-pill-btn btn-secondary"
            style={{ padding: '9px 14px' }}
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft size={15} /> {backLabel}
          </button>

          {isLast ? (
            <button
              type="button"
              className="ios-pill-btn btn-primary"
              style={{ padding: '9px 16px' }}
              onClick={onFinish}
            >
              <Check size={15} /> {doneLabel}
            </button>
          ) : (
            <button
              type="button"
              className="ios-pill-btn btn-primary"
              style={{ padding: '9px 16px' }}
              onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            >
              {nextLabel} <ChevronRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
