import { useState, useCallback } from 'react';

const STORAGE_KEY = 'connections_action_log';

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

function save(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export const ACTION_STATUSES = ['planned', 'in_progress', 'done'];

export const STATUS_CONFIG = {
  planned:     { label: 'Planned',     color: 'bg-blue-100 text-blue-700 border-blue-200' },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  done:        { label: 'Done',        color: 'bg-teal-100 text-teal-700 border-teal-200' },
};

export function useActionLog() {
  const [items, setItems] = useState(load);

  const getStatus = useCallback(
    (id) => items.find(i => i.id === id)?.status ?? null,
    [items]
  );

  const setStatus = useCallback((entry, status) => {
    setItems(prev => {
      const next = prev.filter(i => i.id !== entry.id);
      if (status) next.push({ ...entry, status });
      save(next);
      return next;
    });
  }, []);

  const clearDone = useCallback(() => {
    setItems(prev => {
      const next = prev.filter(i => i.status !== 'done');
      save(next);
      return next;
    });
  }, []);

  return { items, getStatus, setStatus, clearDone };
}
