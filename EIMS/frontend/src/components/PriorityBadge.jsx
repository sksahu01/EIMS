import React from 'react';

const PRIORITY_MAP = {
  High:   'badge badge-high',
  Medium: 'badge badge-medium',
  Low:    'badge badge-low',
};

const DOTS = {
  High:   '🔴',
  Medium: '🟡',
  Low:    '🟢',
};

export default function PriorityBadge({ priority }) {
  return (
    <span className={PRIORITY_MAP[priority] || 'badge'}>
      {DOTS[priority]} {priority}
    </span>
  );
}
