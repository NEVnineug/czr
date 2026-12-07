// Inline SVG icons (stroke-based, 24px grid). Decorative unless a label is provided by the caller.
const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

export const icon = {
  arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowLeft: s('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  chevron: s('<path d="M6 9l6 6 6-6"/>'),
  phone: s('<path d="M5 4h3.5l1.8 4.4-2.2 1.4a11 11 0 0 0 6.1 6.1l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z"/>'),
  pin: s('<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>'),
  clock: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  calendar: s('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  search: s('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  close: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  shield: s('<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  user: s('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.9-3.8 3.9-6 7.5-6s6.6 2.2 7.5 6"/>'),
  doc: s('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6"/>'),
  star: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10 1.8l2.5 5.1 5.6.8-4 3.9 1 5.6L10 14.6l-5 2.6 1-5.6-4-3.9 5.5-.8z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-7.7h2.6l.4-3h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.2a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1z"/></svg>',
  instagram: s('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>'),
  telegram: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.7 4.3L3.4 11c-1.2.5-1.2 1.2-.2 1.5l4.4 1.4 1.7 5.2c.2.6.4.8.8.8s.6-.2.9-.5l2.2-2.1 4.5 3.3c.8.5 1.4.2 1.6-.8l2.9-13.7c.3-1.2-.4-1.7-1.5-1.3zM9.6 14.1l8.3-5.2c.4-.2.7-.1.4.2l-6.8 6.2-.3 3-1.6-4.2z"/></svg>',
  viber: s('<path d="M12 3.2c-4.6 0-8 2.3-8 7.4 0 3 1.2 5 3.2 6.1v3.6l2.9-2.6c.6.1 1.2.1 1.9.1 4.6 0 8-2.3 8-7.2s-3.4-7.4-8-7.4z"/><path d="M9.3 7.8c.3-.3.8-.3 1 .1l.8 1.3c.2.3.1.7-.2.9l-.5.4c.4 1 1.2 1.9 2.2 2.3l.4-.5c.2-.3.6-.4.9-.2l1.3.8c.4.2.4.7.1 1l-.6.6c-.6.6-1.6.7-2.4.2a8.2 8.2 0 0 1-3.3-3.3c-.4-.8-.3-1.8.3-2.4l1-.2z"/>'),
  play: s('<path d="M8 5.5v13l10-6.5-10-6.5z"/>'),
  // direction icons
  pregnancy: s('<circle cx="11" cy="4.6" r="2.1"/><path d="M9.6 8.2c-1.6.7-2.4 2.4-2.3 4.4l.3 3.4c.1.8.7 1.4 1.5 1.4h.4v3.6M12.4 8.4c2.6.5 4.6 2.5 4.6 5 0 2.2-1.6 3.6-3.6 3.6h-1v3.6"/><path d="M12.6 12.2c.9.2 1.6 1 1.6 2"/>'),
  dna: s('<path d="M7 3c0 4.5 10 6.5 10 11s-10 2.5-10 7"/><path d="M17 3c0 4.5-10 6.5-10 11s10 2.5 10 7"/><path d="M8.5 6.5h7M7.5 17.5h9M9.5 10h5"/>'),
  gyn: s('<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>'),
  ultrasound: s('<path d="M4 10a11 11 0 0 1 16 0"/><path d="M6.8 12.7a7 7 0 0 1 10.4 0"/><path d="M9.6 15.3a3 3 0 0 1 4.8 0"/><circle cx="12" cy="18.6" r="1.1" fill="currentColor"/>'),
  thyroid: s('<path d="M12 6v12"/><path d="M12 9c-1.4-3-6-3.4-6.6.4-.6 4.1 1.7 8.2 4.4 8.6 1.4.2 2.2-.6 2.2-2"/><path d="M12 9c1.4-3 6-3.4 6.6.4.6 4.1-1.7 8.2-4.4 8.6-1.4.2-2.2-.6-2.2-2"/>'),
  joint: s('<path d="M8.5 3.5l3 6M15.5 20.5l-3-6"/><circle cx="12" cy="12" r="3"/><path d="M6.6 4.6a2 2 0 1 1 2.8-2.8M17.4 19.4a2 2 0 1 1-2.8 2.8"/>'),
  kidney: s('<path d="M9.5 4C6 4 4 7.3 4 11.5S6 20 9.5 20c2.4 0 3-1.8 2.2-3.6-.6-1.4-.6-2.6.3-3.4s.9-2.2 0-3c-.9-.8-.9-2-.3-3C12.5 5.3 11.9 4 9.5 4z"/><path d="M13 12h3.5c1.5 0 2.5 1 2.5 2.5V20"/>'),
};

// Segmented dome arcs — the logo's motif (also reads as an ultrasound sector)
export const arcs = (cls = 'arcs', stroke = 1.2) => {
  const rings = [140, 112, 84, 56];
  let d = '';
  for (const r of rings) {
    // 3 segments per side with gaps, from 200° to 340° (upper dome)
    const segs = [[198, 228], [232, 266], [274, 308], [312, 342]];
    for (const [a1, a2] of segs) {
      const p = (a) => [160 + r * Math.cos(a * Math.PI / 180), 160 + r * Math.sin(a * Math.PI / 180)].map((v) => v.toFixed(1));
      const [x1, y1] = p(a1), [x2, y2] = p(a2);
      d += `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`;
    }
  }
  return `<svg class="${cls}" viewBox="0 0 320 200" aria-hidden="true" focusable="false"><path d="${d}" stroke-width="${stroke}" vector-effect="non-scaling-stroke"/></svg>`;
};
