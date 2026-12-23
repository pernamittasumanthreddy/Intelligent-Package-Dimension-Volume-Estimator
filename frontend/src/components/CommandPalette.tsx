import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useUnit } from '../hooks/useUnit';

interface CommandAction {
  id: string;
  label: string;
  group: string;
  run: () => void;
}

interface CommandPaletteProps {
  isAdmin: boolean;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isAdmin }) => {
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const { setUnit } = useUnit();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const actions = useMemo<CommandAction[]>(() => {
    const base: CommandAction[] = [
      { id: 'overview', label: 'Go to Overview', group: 'Navigate', run: () => navigate('/dashboard') },
      { id: 'new', label: 'New Package Measurement', group: 'Navigate', run: () => navigate('/dashboard/new') },
      { id: 'batch', label: 'Batch Upload Queue', group: 'Navigate', run: () => navigate('/dashboard/batch') },
      { id: 'list', label: 'My Measurements', group: 'Navigate', run: () => navigate('/dashboard/measurements') },
      { id: 'saved', label: 'Saved Packages', group: 'Navigate', run: () => navigate('/dashboard/saved') },
      { id: 'compare', label: 'Compare Measurements', group: 'Navigate', run: () => navigate('/dashboard/compare') },
      { id: 'analytics', label: 'Customer Analytics', group: 'Navigate', run: () => navigate('/dashboard/analytics') },
      { id: 'carriers', label: 'Carrier Volumetric Weights', group: 'Navigate', run: () => navigate('/dashboard/carriers') },
      { id: 'labels', label: 'Printable Label Generator', group: 'Navigate', run: () => navigate('/dashboard/labels') },
      { id: 'translator', label: 'Shipping Label Translator', group: 'Navigate', run: () => navigate('/dashboard/translator') },
      { id: 'notifs', label: 'Notifications Inbox', group: 'Navigate', run: () => navigate('/dashboard/notifications') },
      { id: 'theme', label: 'Toggle Dark / Light Theme', group: 'Preferences', run: () => toggleTheme() },
      { id: 'u-cm', label: 'Display Units: Centimetres (cm)', group: 'Preferences', run: () => setUnit('cm') },
      { id: 'u-mm', label: 'Display Units: Millimetres (mm)', group: 'Preferences', run: () => setUnit('mm') },
      { id: 'u-in', label: 'Display Units: Inches (in)', group: 'Preferences', run: () => setUnit('in') },
    ];
    if (isAdmin) {
      base.push(
        { id: 'adm-ov', label: 'Admin Overview', group: 'Admin', run: () => navigate('/admin') },
        { id: 'adm-usr', label: 'User Management', group: 'Admin', run: () => navigate('/admin/users') },
        { id: 'adm-rules', label: 'Shipping Rules Editor', group: 'Admin', run: () => navigate('/admin/rules') },
        { id: 'adm-mod', label: 'Model Registry & Benchmark', group: 'Admin', run: () => navigate('/admin/models') },
        { id: 'adm-log', label: 'Audit Activity Log', group: 'Admin', run: () => navigate('/admin/audit-logs') },
        { id: 'adm-set', label: 'System Settings & Storage', group: 'Admin', run: () => navigate('/admin/settings') }
      );
    }
    return base;
  }, [isAdmin, navigate, toggleTheme, setUnit]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q));
  }, [actions, query]);

  const execute = (action: CommandAction) => {
    action.run();
    setOpen(false);
    setQuery('');
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden md:inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-white px-3 py-1.5 text-xs text-mutedgrey-dark hover:border-industrial transition-colors"
        aria-label="Open command palette"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Jump...</span>
        <kbd className="num-mono rounded bg-ivory px-1.5 py-0.5 text-[10px] font-semibold">Ctrl K</kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[12vh] px-4 bg-charcoal/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div
        className="w-full max-w-lg rounded-2xl border border-white/15 bg-charcoal text-ivory shadow-panel-dark overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
          <Search className="h-4 w-4 text-industrial shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, units, or actions..."
            className="flex-1 bg-transparent text-sm text-ivory placeholder:text-mutedgrey focus:outline-none"
          />
          <button onClick={() => setOpen(false)} aria-label="Close palette" className="text-mutedgrey hover:text-ivory">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs text-mutedgrey">No matching commands.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => execute(item)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-mutedgrey mr-2">{item.group}</span>
                  <span>{item.label}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-industrial" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
