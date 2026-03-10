import React from 'react';

const STATUS_CLASS = {
  'Open':        'badge badge-open',
  'In Progress': 'badge badge-progress',
  'Resolved':    'badge badge-resolved',
  'Closed':      'badge badge-closed',
};

const STATUS_ICONS = {
  'Open':        '●',
  'In Progress': '◐',
  'Resolved':    '✓',
  'Closed':      '✕',
};

export default function StatusBadge({ status }) {
  return (
    <span className={STATUS_CLASS[status] || 'badge'}>
      {STATUS_ICONS[status]} {status}
    </span>
  );
}
