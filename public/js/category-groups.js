(function () {
  function svg(body) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  const ICONS = {
    BLACKSPOT: svg('<path d="M12 3.5 21 20H3L12 3.5z"/><path d="M12 9.5v4.5"/><path d="M12 17h.01"/>'),
    TROUBLESPOT: svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v5"/><path d="M12 16h.01"/>'),
    'RAWAN LAKA': svg('<path d="M4 16h16"/><path d="M7 16l2-5h6l2 5"/><circle cx="8" cy="16.5" r="1.2"/><circle cx="16" cy="16.5" r="1.2"/>'),
    'RAWAN BENCANA': svg('<path d="M8 18a4 4 0 0 1-.4-8 5 5 0 0 1 9.6 1.4A3.5 3.5 0 0 1 16.5 18H8z"/>'),
    'RAWAN LANGGAR': svg('<path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3z"/><path d="M9 12l2 2 4-4"/>'),
    'RAWAN MACET / PERLAMBATAN': svg('<path d="M4 7h16"/><path d="M4 12h10"/><path d="M4 17h13"/>'),
    'RAWAN TINDAK PIDANA': svg('<rect x="6" y="10" width="12" height="9" rx="1.5"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/>'),
    ACCIDENT: svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>'),
    VIOLATION: svg('<path d="M7 3h10v18l-5-2.5L7 21V3z"/>'),
    TRAFFIC: svg('<path d="M4 7h16"/><path d="M4 12h16" stroke-dasharray="2.5 2.5"/><path d="M4 17h16"/>'),
    VEHICLE: svg('<path d="M4 15h16v3H4z"/><path d="M6 15l2-5h8l2 5"/><circle cx="8" cy="18" r="1.3"/><circle cx="16" cy="18" r="1.3"/>'),
    'PEOPLE MOBILITY': svg('<circle cx="8" cy="8" r="2"/><circle cx="16" cy="8" r="2"/><path d="M4.5 19c.6-2.4 2.2-3.5 3.5-3.5S11 16.6 11.5 19"/><path d="M12.5 19c.6-2.4 2.2-3.5 3.5-3.5s2.9 1.1 3.5 3.5"/>'),
    'PANJANG JALAN': svg('<path d="M5 19 10 5"/><path d="M14 5l5 14"/><path d="M12 8v2"/><path d="M12 13v2"/><path d="M12 18v1"/>'),
    PENDUDUK: svg('<circle cx="12" cy="8" r="3"/><path d="M6 19c1-3 3-4.5 6-4.5s5 1.5 6 4.5"/>'),
    'DRIVING LICENSE': svg('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="9" cy="12" r="2"/><path d="M13 11h5"/><path d="M13 14h4"/>'),
    'MEDIA ACTIVITY': svg('<path d="M5 10v4h3l5 3V7L8 10H5z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5"/>'),
    'CONTIGENCY SERVICE': svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v2"/><path d="M12 18v2"/><path d="M4 12h2"/><path d="M18 12h2"/>'),
    'OBJECT VITAL': svg('<path d="M4 20V9l8-5 8 5v11"/><path d="M10 20v-6h4v6"/>'),
  };

  const GROUPS = [
    {
      id: 'kerawanan',
      label: 'Kerawanan',
      color: '#B45309',
      keys: [
        'BLACKSPOT',
        'TROUBLESPOT',
        'RAWAN LAKA',
        'RAWAN BENCANA',
        'RAWAN LANGGAR',
        'RAWAN MACET / PERLAMBATAN',
        'RAWAN TINDAK PIDANA',
      ],
    },
    {
      id: 'kejadian',
      label: 'Kejadian',
      color: '#A83A32',
      keys: ['ACCIDENT', 'VIOLATION'],
    },
    {
      id: 'lalu-lintas',
      label: 'Lalu lintas',
      color: '#1F5F8B',
      keys: ['TRAFFIC', 'VEHICLE', 'PEOPLE MOBILITY', 'PANJANG JALAN'],
    },
    {
      id: 'masyarakat',
      label: 'Masyarakat & layanan',
      color: '#2F6F5E',
      keys: ['PENDUDUK', 'DRIVING LICENSE', 'MEDIA ACTIVITY', 'CONTIGENCY SERVICE', 'OBJECT VITAL'],
    },
  ];

  const FALLBACK = { id: 'lainnya', label: 'Lainnya', color: '#6B7280', order: GROUPS.length };

  const byKey = {};
  GROUPS.forEach((group, order) => {
    group.keys.forEach((key) => {
      byKey[key] = order;
    });
  });

  window.CATEGORY_GROUP_LIST = GROUPS.map((group, order) => ({
    id: group.id,
    label: group.label,
    color: group.color,
    order,
  }));

  window.categoryVisual = function categoryVisual(key) {
    const name = String(key || '').trim().toUpperCase();
    const order = Object.prototype.hasOwnProperty.call(byKey, name) ? byKey[name] : FALLBACK.order;
    const group = GROUPS[order] || FALLBACK;
    return {
      id: group.id,
      label: group.label,
      color: group.color,
      order,
      icon: ICONS[name] || svg('<circle cx="12" cy="12" r="7"/>'),
    };
  };
}());
