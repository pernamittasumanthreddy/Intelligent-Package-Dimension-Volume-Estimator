import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Loader2, Power, Trash2, Upload } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { adminApi, extractErrorMessage } from '../../services/api';
import { ModelEvaluation, ModelVersion } from '../../types';
import { useToast } from '../../hooks/useToast';

export const AdminModelsPage: React.FC = () => {
  const { toast } = useToast();
  const [models, setModels] = useState<ModelVersion[]>([]);
  const [evaluations, setEvaluations] = useState<ModelEvaluation[]>([]);
  const [benchmark, setBenchmark] = useState<{
    engine: string;
    classes: string[];
    metrics: {
      accuracy?: number;
      precision_macro?: number;
      recall_macro?: number;
      macro_f1?: number;
      avg_inference_ms?: number;
      train_samples?: number;
      test_samples?: number;
      confusion_matrix?: number[][];
      labels?: string[];
    };
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    model_name: '',
    version: '',
    architecture: 'OpenCV + RandomForest Descriptor Classifier',
    description: '',
    accuracy: '0.94',
    macro_f1: '0.93',
    status: 'staging',
  });
  const [artifactFile, setArtifactFile] = useState<File | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, eRes] = await Promise.all([adminApi.models(), adminApi.modelEvaluations()]);
      setModels(mRes.results);
      setEvaluations(eRes);
      try {
        setBenchmark(await adminApi.modelBenchmark());
      } catch {
        setBenchmark(null);
      }
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (m: ModelVersion) => {
    const action = m.status === 'active' ? 'deactivate' : 'activate';
    try {
      await adminApi.toggleModel(m.id, action);
      toast(`${m.model_name} v${m.version} ${action}d.`, 'success');
      load();
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.model_name.trim() || !form.version.trim()) {
      toast('Model name and version are required.', 'warning');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('model_name', form.model_name.trim());
      fd.append('version', form.version.trim());
      fd.append('architecture', form.architecture);
      fd.append('description', form.description);
      fd.append('status', form.status);
      fd.append(
        'accuracy_metrics',
        JSON.stringify({ accuracy: Number(form.accuracy) || 0, macro_f1: Number(form.macro_f1) || 0 })
      );
      if (artifactFile) fd.append('artifact_file', artifactFile);

      await adminApi.uploadModel(fd);
      toast('Model version registered.', 'success');
      setShowUpload(false);
      setForm({ ...form, model_name: '', version: '', description: '' });
      setArtifactFile(null);
      load();
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to register model version.'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteModel(id);
      toast('Model version deleted.', 'info');
      load();
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <DashboardLayout
      variant="admin"
      title="Model Management"
      subtitle="Monitor active vision engines, evaluation metrics, and upload trained model versions."
      actions={
        <button
          onClick={() => setShowUpload((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-industrial px-4 py-2 text-xs sm:text-sm font-bold text-charcoal hover:bg-industrial-hover"
        >
          <Upload className="h-4 w-4" />
          Upload Model Version
        </button>
      }
    >
      {showUpload && (
        <form onSubmit={handleUpload} className="mb-6 rounded-3xl border border-industrial/40 bg-white p-6 shadow-panel space-y-4">
          <h3 className="font-display text-lg font-bold text-charcoal">Register New Trained Model</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input placeholder="Model Name (e.g. PackVision CV)" value={form.model_name} onChange={(e) => setForm({ ...form, model_name: e.target.value })} className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm" />
            <input placeholder="Version (e.g. 1.1.0)" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm">
              <option value="staging">Staging</option>
              <option value="active">Activate Immediately</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input placeholder="Architecture" value={form.architecture} onChange={(e) => setForm({ ...form, architecture: e.target.value })} className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm" />
            <input type="number" step="0.001" placeholder="Accuracy (0–1)" value={form.accuracy} onChange={(e) => setForm({ ...form, accuracy: e.target.value })} className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm" />
            <input type="number" step="0.001" placeholder="Macro F1 (0–1)" value={form.macro_f1} onChange={(e) => setForm({ ...form, macro_f1: e.target.value })} className="rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm" />
          </div>
          <textarea placeholder="Release notes / dataset description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input type="file" onChange={(e) => setArtifactFile(e.target.files?.[0] || null)} className="text-xs text-mutedgrey-dark" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowUpload(false)} className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={uploading} className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal px-5 py-2 text-xs font-bold text-ivory hover:bg-industrial hover:text-charcoal">
                {uploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Version
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {models.map((m) => {
              const ev = evaluations.find((e) => e.id === m.id);
              return (
                <div
                  key={m.id}
                  className={`rounded-3xl border p-6 shadow-panel transition-all ${
                    m.status === 'active' ? 'border-industrial bg-charcoal text-ivory' : 'border-ivory-300 bg-white text-charcoal'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${m.status === 'active' ? 'bg-industrial text-charcoal' : 'bg-ivory text-industrial'}`}>
                        <Cpu className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold">{m.model_name} v{m.version}</h3>
                        <p className={`text-xs ${m.status === 'active' ? 'text-ivory/70' : 'text-mutedgrey-dark'}`}>{m.architecture}</p>
                      </div>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>

                  {m.description && (
                    <p className={`mt-3 text-sm leading-relaxed ${m.status === 'active' ? 'text-ivory/80' : 'text-mutedgrey-dark'}`}>
                      {m.description}
                    </p>
                  )}

                  <div className={`mt-4 grid grid-cols-3 gap-2 rounded-2xl p-3 text-center ${m.status === 'active' ? 'bg-white/5' : 'bg-ivory'}`}>
                    <div>
                      <p className="num-mono text-[10px] text-mutedgrey">ACCURACY</p>
                      <p className="num-mono text-sm font-bold">{m.accuracy_metrics?.accuracy ? `${(m.accuracy_metrics.accuracy * 100).toFixed(1)}%` : '—'}</p>
                    </div>
                    <div>
                      <p className="num-mono text-[10px] text-mutedgrey">MACRO F1</p>
                      <p className="num-mono text-sm font-bold text-industrial">{m.accuracy_metrics?.macro_f1 ? `${(m.accuracy_metrics.macro_f1 * 100).toFixed(1)}%` : '—'}</p>
                    </div>
                    <div>
                      <p className="num-mono text-[10px] text-mutedgrey">INFERENCES</p>
                      <p className="num-mono text-sm font-bold">{ev?.total_inferences ?? 0}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-mutedgrey">Uploaded by {m.uploaded_by_email}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggle(m)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                          m.status === 'active'
                            ? 'bg-white/10 text-ivory hover:bg-white/20'
                            : 'bg-industrial text-charcoal hover:bg-industrial-hover'
                        }`}
                      >
                        {m.status === 'active' ? <Power className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        {m.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      {m.status !== 'active' && (
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="rounded-xl p-2 text-mutedgrey hover:bg-red-50 hover:text-red-600"
                          title="Delete version"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Held-Out Benchmark & 6x6 Confusion Matrix */}
          {benchmark?.metrics?.confusion_matrix && (
            <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-charcoal">
                    Local Classifier Benchmark ({benchmark.engine})
                  </h3>
                  <p className="text-xs text-mutedgrey-dark">
                    Held-out evaluation: {benchmark.metrics.train_samples} train / {benchmark.metrics.test_samples} test samples
                  </p>
                </div>
                <span className="num-mono rounded-full bg-ivory border border-ivory-300 px-3 py-1 text-xs font-bold text-industrial">
                  {benchmark.metrics.avg_inference_ms?.toFixed(4)} ms / sample
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  { label: 'Accuracy', val: benchmark.metrics.accuracy },
                  { label: 'Macro Precision', val: benchmark.metrics.precision_macro },
                  { label: 'Macro Recall', val: benchmark.metrics.recall_macro },
                  { label: 'Macro F1', val: benchmark.metrics.macro_f1 },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-2xl bg-ivory p-3">
                    <p className="num-mono text-[10px] uppercase text-mutedgrey-dark">{metric.label}</p>
                    <p className="num-mono text-xl font-bold text-charcoal mt-0.5">
                      {metric.val != null ? `${(metric.val * 100).toFixed(2)}%` : '—'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="p-2 text-left text-[10px] uppercase text-mutedgrey-dark">True \ Pred</th>
                      {(benchmark.metrics.labels || benchmark.classes).map((lbl) => (
                        <th key={lbl} className="p-2 text-[10px] font-semibold text-charcoal whitespace-nowrap">
                          {lbl.split(' ')[0]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {benchmark.metrics.confusion_matrix.map((row, ri) => (
                      <tr key={ri}>
                        <td className="p-2 text-left font-semibold text-charcoal whitespace-nowrap">
                          {(benchmark.metrics.labels || benchmark.classes)[ri]}
                        </td>
                        {row.map((val, ci) => {
                          const isDiag = ri === ci;
                          const cls = isDiag
                            ? 'bg-emerald-100 text-emerald-900 font-bold'
                            : val > 0
                              ? 'bg-industrial-soft text-industrial-deep font-semibold'
                              : 'bg-ivory text-mutedgrey';
                          return (
                            <td key={ci} className={`num-mono p-2 border border-white rounded ${cls}`}>
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};
