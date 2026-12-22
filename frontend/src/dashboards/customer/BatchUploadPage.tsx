import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Layers,
  Loader2,
  Play,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { extractErrorMessage, measurementApi } from '../../services/api';
import { Measurement } from '../../types';
import { useToast } from '../../hooks/useToast';
import { useUnit } from '../../hooks/useUnit';

type QueueStatus = 'queued' | 'processing' | 'completed' | 'needs_calibration' | 'error';

interface QueueItem {
  id: string;
  file: File;
  preview: string;
  name: string;
  status: QueueStatus;
  progress: number;
  message: string;
  result?: Measurement;
}

const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const BatchUploadPage: React.FC = () => {
  const { toast } = useToast();
  const { formatTriplet } = useUnit();
  const inputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<QueueItem[]>([]);
  const [referenceMode, setReferenceMode] = useState<'auto' | 'manual'>('auto');
  const [knownLength, setKnownLength] = useState('');
  const [knownUnit, setKnownUnit] = useState('cm');
  const [running, setRunning] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const next: QueueItem[] = [];
    for (let i = 0; i < Math.min(files.length, 10 - items.length); i++) {
      const f = files[i];
      if (!ALLOWED.includes(f.type)) continue;
      next.push({
        id: `${Date.now()}-${i}-${f.name}`,
        file: f,
        preview: URL.createObjectURL(f),
        name: f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
        status: 'queued',
        progress: 0,
        message: 'Ready to process',
      });
    }
    if (next.length > 0) setItems((prev) => [...prev, ...next]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const processSingle = async (item: QueueItem) => {
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, status: 'processing', progress: 10, message: 'Uploading...' } : x))
    );
    try {
      const fd = new FormData();
      fd.append('image', item.file);
      fd.append('package_name', item.name);
      fd.append('reference_mode', referenceMode);
      if (knownLength) {
        fd.append('known_dimension_value', knownLength);
        fd.append('known_dimension_unit', knownUnit);
      }

      const res = await measurementApi.analyze(fd, (pct) => {
        setItems((prev) =>
          prev.map((x) => (x.id === item.id ? { ...x, progress: Math.min(95, pct), message: pct < 100 ? `Uploading ${pct}%` : 'Running OpenCV...' } : x))
        );
      });

      const nextStatus: QueueStatus =
        res.processing_status === 'completed' ? 'completed' : 'needs_calibration';
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? { ...x, status: nextStatus, progress: 100, message: res.status_message, result: res }
            : x
        )
      );
    } catch (err) {
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? { ...x, status: 'error', progress: 0, message: extractErrorMessage(err, 'Analysis failed.') }
            : x
        )
      );
    }
  };

  const runQueue = async () => {
    const pending = items.filter((x) => x.status === 'queued' || x.status === 'error');
    if (pending.length === 0) return;
    setRunning(true);
    for (const item of pending) {
      await processSingle(item);
    }
    setRunning(false);
    toast(`Batch finished processing ${pending.length} image${pending.length === 1 ? '' : 's'}.`, 'success');
  };

  const doneCount = items.filter((x) => x.status === 'completed' || x.status === 'needs_calibration').length;

  return (
    <DashboardLayout
      title="Batch Multi-Package Upload Queue"
      subtitle="Drop up to 10 package images, apply shared calibration defaults, and run sequential OpenCV analyses."
      actions={
        <button
          type="button"
          onClick={() => measurementApi.exportCsv(false).then(() => toast('CSV exported.', 'success')).catch(() => toast('Export failed.', 'error'))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-industrial"
        >
          <FileSpreadsheet className="h-4 w-4 text-success" />
          Export CSV
        </button>
      }
    >
      {/* Shared Batch Calibration Config */}
      <div className="mb-6 rounded-3xl border border-ivory-300 bg-white p-5 shadow-panel flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
              Default Calibration
            </label>
            <select
              value={referenceMode}
              onChange={(e) => setReferenceMode(e.target.value as 'auto' | 'manual')}
              className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2 text-sm"
            >
              <option value="auto">Auto Reference Card (Fallback Manual)</option>
              <option value="manual">Manual Known Length</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
              Known Length ({referenceMode === 'manual' ? 'Required' : 'Optional'})
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={knownLength}
              onChange={(e) => setKnownLength(e.target.value)}
              placeholder="e.g. 32.0"
              className="num-mono w-32 rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">Unit</label>
            <select value={knownUnit} onChange={(e) => setKnownUnit(e.target.value)} className="rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm">
              <option value="cm">cm</option>
              <option value="mm">mm</option>
              <option value="in">in</option>
              <option value="m">m</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => addFiles(e.target.files)} className="hidden" />
          <button
            type="button"
            disabled={items.length >= 10 || running}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory px-4 py-2.5 text-xs font-semibold text-charcoal hover:border-industrial disabled:opacity-45"
          >
            <Upload className="h-4 w-4 text-industrial" />
            Add Images ({items.length}/10)
          </button>
          <button
            type="button"
            disabled={running || items.filter((x) => x.status === 'queued' || x.status === 'error').length === 0}
            onClick={runQueue}
            className="inline-flex items-center gap-1.5 rounded-xl bg-industrial px-5 py-2.5 text-xs font-bold text-charcoal hover:bg-industrial-hover disabled:opacity-50"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Process Queue
          </button>
        </div>
      </div>

      {/* Drop Area / Queue List */}
      {items.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
          className="rounded-3xl border-2 border-dashed border-ivory-300 bg-white p-14 text-center shadow-panel"
        >
          <Layers className="h-10 w-10 text-industrial mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-charcoal">Drop multiple package photos here</h2>
          <p className="text-sm text-mutedgrey-dark mt-1">Supports JPG, PNG, and WEBP (up to 10 images per batch).</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-colors"
          >
            <Upload className="h-4 w-4" />
            Select Images
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-mutedgrey-dark px-1">
            <span>Progress: <strong className="text-charcoal">{doneCount} / {items.length}</strong> analyzed</span>
            {running && <span className="num-mono text-industrial">PROCESSING...</span>}
          </div>
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-panel flex flex-col sm:flex-row sm:items-center gap-4">
              <img src={item.preview} alt={item.name} className="h-16 w-20 rounded-xl object-cover bg-charcoal-900 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-bold text-sm text-charcoal">{item.name}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold capitalize">
                    {item.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                    {item.status === 'processing' && <Loader2 className="h-3.5 w-3.5 animate-spin text-industrial" />}
                    {(item.status === 'needs_calibration' || item.status === 'error') && <AlertTriangle className="h-3.5 w-3.5 text-industrial" />}
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-mutedgrey-dark mt-0.5 truncate">{item.message}</p>
                {item.result && item.result.length_cm != null && (
                  <p className="num-mono text-xs font-semibold text-industrial mt-1">
                    {formatTriplet(item.result.length_cm, item.result.width_cm, item.result.height_cm)} · {item.result.volume_litres?.toFixed(2)} L · {item.result.shipping_category}
                  </p>
                )}
                {item.status === 'processing' && (
                  <div className="mt-2 h-1.5 w-full rounded-full bg-ivory overflow-hidden">
                    <div className="h-full bg-industrial transition-all" style={{ width: `${item.progress}%` }} />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.result && (
                  <Link
                    to={`/measurements/${item.result.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-charcoal px-3 py-1.5 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Result
                  </Link>
                )}
                {item.status === 'error' && !running && (
                  <button onClick={() => processSingle(item)} className="rounded-xl border border-ivory-300 p-2 text-charcoal hover:border-industrial" title="Retry">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                {!running && (
                  <button onClick={() => removeItem(item.id)} className="rounded-xl p-2 text-mutedgrey-dark hover:bg-red-50 hover:text-red-600" title="Remove">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
