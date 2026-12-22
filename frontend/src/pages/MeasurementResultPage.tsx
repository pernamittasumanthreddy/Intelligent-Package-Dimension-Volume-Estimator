import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Box,
  Calendar,
  CheckCircle2,
  Eye,
  FileDown,
  Loader2,
  RefreshCw,
  Ruler,
  Scale,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PackageBox3D } from '../three-dimensional/PackageBox3D';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { extractErrorMessage, measurementApi } from '../services/api';
import { Measurement } from '../types';
import { useToast } from '../hooks/useToast';
import { useUnit } from '../hooks/useUnit';

export const MeasurementResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { unit, convertFromCm } = useUnit();

  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewTab, setViewTab] = useState<'3d' | 'annotated' | 'original'>('3d');
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [recalcOpen, setRecalcOpen] = useState(false);
  const [recalculating, setRecalculating] = useState(false);

  const [recalcForm, setRecalcForm] = useState({
    reference_mode: 'manual',
    known_dimension_value: '',
    known_dimension_unit: 'cm',
    known_dimension_axis: 'length',
    known_height_value: '',
    known_height_unit: 'cm',
    user_weight_kg: '',
    content_density_key: '',
  });

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await measurementApi.get(Number(id));
      setMeasurement(data);
      if (data.processing_status !== 'completed') setViewTab('annotated');
      const ci = data.calibration_inputs || {};
      setRecalcForm({
        reference_mode: String(ci.reference_mode || 'manual'),
        known_dimension_value: ci.known_dimension_value ? String(ci.known_dimension_value) : '',
        known_dimension_unit: String(ci.known_dimension_unit || 'cm'),
        known_dimension_axis: String(ci.known_dimension_axis || 'length'),
        known_height_value: ci.known_height_value ? String(ci.known_height_value) : '',
        known_height_unit: String(ci.known_height_unit || 'cm'),
        user_weight_kg: ci.user_weight_kg ? String(ci.user_weight_kg) : '',
        content_density_key: String(ci.content_density_key || ''),
      });
    } catch (err) {
      toast(extractErrorMessage(err, 'Could not load measurement.'), 'error');
      navigate('/dashboard/measurements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!measurement) return;
    setDownloading(true);
    try {
      await measurementApi.downloadPdf(measurement.id, measurement.package.package_code);
      toast('PDF report downloaded.', 'success');
    } catch {
      toast('Failed to generate PDF report.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!measurement) return;
    try {
      const next = await measurementApi.toggleSave(measurement.id, !measurement.is_saved);
      setMeasurement(next);
      toast(next.is_saved ? 'Measurement saved to workspace.' : 'Removed from saved list.', 'info');
    } catch {
      toast('Could not update saved status.', 'error');
    }
  };

  const handleRecalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!measurement) return;
    setRecalculating(true);
    try {
      const payload: Record<string, unknown> = {
        reference_mode: recalcForm.reference_mode,
        known_dimension_unit: recalcForm.known_dimension_unit,
        known_dimension_axis: recalcForm.known_dimension_axis,
        known_height_unit: recalcForm.known_height_unit,
        content_density_key: recalcForm.content_density_key,
      };
      if (recalcForm.known_dimension_value) payload.known_dimension_value = Number(recalcForm.known_dimension_value);
      if (recalcForm.known_height_value) payload.known_height_value = Number(recalcForm.known_height_value);
      if (recalcForm.user_weight_kg) payload.user_weight_kg = Number(recalcForm.user_weight_kg);

      const updated = await measurementApi.recalculate(measurement.id, payload);
      setMeasurement(updated);
      setRecalcOpen(false);
      if (updated.processing_status === 'completed') setViewTab('3d');
      toast('Measurement recalculated with updated calibration.', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Recalculation failed.'), 'error');
    } finally {
      setRecalculating(false);
    }
  };

  const handleDelete = async () => {
    if (!measurement) return;
    setDeleting(true);
    try {
      await measurementApi.delete(measurement.id);
      toast('Measurement record deleted.', 'success');
      navigate('/dashboard/measurements');
    } catch (err) {
      toast(extractErrorMessage(err, 'Delete failed.'), 'error');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading || !measurement) {
    return (
      <DashboardLayout title="Measurement Report">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-industrial" />
        </div>
      </DashboardLayout>
    );
  }

  const isComplete = measurement.processing_status === 'completed';
  const guidance = measurement.analysis_metadata?.guidance || [];
  const steps = measurement.analysis_metadata?.pipeline_steps || [];

  return (
    <DashboardLayout
      title={measurement.package.package_name}
      subtitle={`${measurement.package.package_code} · Analyzed ${new Date(measurement.created_at).toLocaleString()}`}
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs font-semibold text-charcoal hover:border-industrial transition-colors"
          >
            {measurement.is_saved ? <BookmarkCheck className="h-4 w-4 text-success" /> : <Bookmark className="h-4 w-4" />}
            <span className="hidden sm:inline">{measurement.is_saved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-industrial px-3.5 py-2 text-xs sm:text-sm font-bold text-charcoal hover:bg-industrial-hover transition-colors shadow-industrial disabled:opacity-60"
          >
            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
            <span className="hidden sm:inline">Download PDF</span>
          </button>
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard/measurements"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-mutedgrey-dark hover:text-charcoal"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Measurements
        </Link>
        <div className="flex items-center gap-2">
          <StatusBadge status={measurement.processing_status} />
          {measurement.shipping_category && <StatusBadge status={measurement.shipping_category} />}
        </div>
      </div>

      {/* Calibration Warning Banner if incomplete */}
      {!isComplete && (
        <div className="mb-6 rounded-2xl border border-industrial/40 bg-industrial-soft/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-industrial-deep shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-charcoal text-sm">{measurement.status_message}</p>
              {guidance.length > 0 && (
                <ul className="mt-1 list-disc list-inside text-xs text-charcoal/80 space-y-0.5">
                  {guidance.map((g) => <li key={g}>{g}</li>)}
                </ul>
              )}
            </div>
          </div>
          <button
            onClick={() => setRecalcOpen(true)}
            className="shrink-0 rounded-xl bg-charcoal px-4 py-2 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-colors"
          >
            Add Calibration &amp; Recalculate
          </button>
        </div>
      )}

      {/* Main Split View: 3D/Image Viewport + KPI Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl bg-charcoal border border-charcoal-700 overflow-hidden shadow-panel-dark">
            {/* Viewport Switcher */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="inline-flex rounded-xl bg-charcoal-900 p-1 gap-1">
                {[
                  { key: '3d', label: '3D Package', icon: Box, disabled: !isComplete },
                  { key: 'annotated', label: 'CV Overlay', icon: Eye, disabled: !measurement.annotated_image_url },
                  { key: 'original', label: 'Original Photo', icon: Upload, disabled: !measurement.package.image_url },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      disabled={tab.disabled}
                      onClick={() => setViewTab(tab.key as '3d' | 'annotated' | 'original')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-40 ${
                        viewTab === tab.key ? 'bg-industrial text-charcoal' : 'text-ivory/75 hover:text-ivory'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              {measurement.px_per_cm && (
                <span className="num-mono text-[11px] text-emerald-400">
                  {measurement.px_per_cm.toFixed(2)} px/cm
                </span>
              )}
            </div>

            <div className="relative bg-charcoal-900 min-h-[360px] flex items-center justify-center">
              {viewTab === '3d' && isComplete ? (
                <PackageBox3D
                  lengthCm={measurement.length_cm || 20}
                  widthCm={measurement.width_cm || 15}
                  heightCm={measurement.height_cm || 10}
                  interactiveOrbit
                  showLabels
                  className="h-[380px] sm:h-[420px] w-full"
                />
              ) : viewTab === 'annotated' && measurement.annotated_image_url ? (
                <img
                  src={measurement.annotated_image_url}
                  alt="Computer vision annotated package contour and dimensions"
                  className="max-h-[420px] w-full object-contain"
                />
              ) : measurement.package.image_url ? (
                <img
                  src={measurement.package.image_url}
                  alt={measurement.package.package_name}
                  className="max-h-[420px] w-full object-contain"
                />
              ) : (
                <p className="text-mutedgrey text-sm">Preview unavailable.</p>
              )}
            </div>

            {viewTab === '3d' && isComplete && (
              <div className="px-4 py-2.5 border-t border-white/10 text-[11px] text-mutedgrey flex items-center justify-between">
                <span>Drag to rotate · Scroll to zoom proportional 3D model</span>
                <span className="num-mono text-ivory/75">
                  UNCERTAINTY ±{measurement.uncertainty_pct?.toFixed(1) || '—'}%
                </span>
              </div>
            )}
          </div>

          {/* Pipeline Trace */}
          <div className="rounded-3xl bg-white border border-ivory-300 p-5 shadow-panel">
            <h3 className="text-sm font-bold text-charcoal mb-3">7-Step Analysis Trace</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {steps.map((s) => (
                <div key={s.step} className="flex items-center justify-between rounded-xl bg-ivory px-3 py-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${s.status === 'ok' ? 'text-success' : 'text-industrial'}`} />
                    <span className="truncate font-medium text-charcoal">
                      {s.step}. {s.name}
                    </span>
                  </div>
                  <span className="num-mono text-[10px] uppercase text-mutedgrey-dark ml-2">{s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Result Panels */}
        <div className="lg:col-span-5 space-y-4">
          {/* Measurement Information Panel */}
          <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial mb-4">
              <Ruler className="h-4 w-4" />
              Measurement Information
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="rounded-2xl bg-ivory p-3.5 text-center border border-ivory-200">
                <p className="num-mono text-[10px] text-mutedgrey-dark">LENGTH</p>
                <p className="num-mono text-lg font-bold text-charcoal mt-0.5">
                  {measurement.length_cm != null ? `${convertFromCm(measurement.length_cm).toFixed(unit === 'mm' ? 0 : 1)}` : '—'}
                </p>
                <p className="num-mono text-[10px] text-mutedgrey">{unit}</p>
              </div>
              <div className="rounded-2xl bg-ivory p-3.5 text-center border border-ivory-200">
                <p className="num-mono text-[10px] text-mutedgrey-dark">WIDTH</p>
                <p className="num-mono text-lg font-bold text-charcoal mt-0.5">
                  {measurement.width_cm != null ? `${convertFromCm(measurement.width_cm).toFixed(unit === 'mm' ? 0 : 1)}` : '—'}
                </p>
                <p className="num-mono text-[10px] text-mutedgrey">{unit}</p>
              </div>
              <div className="rounded-2xl bg-ivory p-3.5 text-center border border-ivory-200">
                <p className="num-mono text-[10px] text-mutedgrey-dark">HEIGHT</p>
                <p className="num-mono text-lg font-bold text-charcoal mt-0.5">
                  {measurement.height_cm != null ? `${convertFromCm(measurement.height_cm).toFixed(unit === 'mm' ? 0 : 1)}` : '—'}
                </p>
                <p className="num-mono text-[10px] text-mutedgrey">{unit}</p>
              </div>
            </div>

            <dl className="divide-y divide-ivory-200 text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-mutedgrey-dark">Total Volume (cm³)</dt>
                <dd className="num-mono font-semibold text-charcoal">
                  {measurement.volume_cm3 != null ? `${measurement.volume_cm3.toLocaleString()} cm³` : '—'}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-mutedgrey-dark">Volume (Litres)</dt>
                <dd className="num-mono font-bold text-industrial">
                  {measurement.volume_litres != null ? `${measurement.volume_litres.toFixed(3)} L` : '—'}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-mutedgrey-dark">Confidence Score</dt>
                <dd className="num-mono font-bold text-success">
                  {(measurement.confidence_score * 100).toFixed(1)}%
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-mutedgrey-dark">Calibration Method</dt>
                <dd className="font-medium text-charcoal capitalize text-right">
                  {measurement.calibration_method.replace(/_/g, ' ')}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-mutedgrey-dark">Height Source</dt>
                <dd className="font-medium text-charcoal capitalize text-right">
                  {measurement.height_source ? measurement.height_source.replace(/_/g, ' ') : '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Package Information */}
          <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal mb-3">
              <Box className="h-4 w-4 text-industrial" />
              Package Information
            </div>
            <dl className="divide-y divide-ivory-200 text-sm">
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark">Package ID</dt><dd className="num-mono font-semibold">{measurement.package.package_code}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark">Package Type</dt><dd className="font-medium">{measurement.detected_package_type || measurement.package.package_type}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark">Detected Shape</dt><dd className="font-medium">{measurement.detected_shape || 'Unknown'}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Analysis Date</dt><dd className="num-mono text-xs">{new Date(measurement.created_at).toLocaleDateString()}</dd></div>
            </dl>
          </div>

          {/* Shipping & Weight Information */}
          <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal mb-3">
              <Truck className="h-4 w-4 text-industrial" />
              Shipping Information
            </div>
            <dl className="divide-y divide-ivory-200 text-sm">
              <div className="py-2 flex justify-between items-center"><dt className="text-mutedgrey-dark">Shipping Category</dt><dd>{measurement.shipping_category ? <StatusBadge status={measurement.shipping_category} /> : '—'}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark">Dimensional Size</dt><dd className="font-medium">{measurement.dimensional_size || '—'}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark">Packaging Class</dt><dd className="font-medium text-right max-w-[60%]">{measurement.suggested_packaging_class || '—'}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark">Volumetric Weight</dt><dd className="num-mono font-semibold">{measurement.dim_weight_kg != null ? `${measurement.dim_weight_kg.toFixed(2)} kg` : '—'}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-mutedgrey-dark inline-flex items-center gap-1"><Scale className="h-3.5 w-3.5" />Weight Category</dt><dd className="font-medium text-right">{measurement.weight_category || 'Input required'}</dd></div>
            </dl>
            {measurement.weight_basis && (
              <p className="mt-3 text-[11px] text-mutedgrey-dark bg-ivory rounded-xl p-2.5">
                {measurement.weight_basis}
              </p>
            )}
          </div>

          {/* Actions Strip */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setRecalcOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-ivory-300 bg-white px-4 py-3 text-xs font-semibold text-charcoal hover:border-industrial transition-colors"
            >
              <RefreshCw className="h-4 w-4 text-industrial" />
              Recalculate
            </button>
            <Link
              to="/dashboard/new"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-colors"
            >
              <Upload className="h-4 w-4" />
              Upload Another
            </Link>
            <button
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-industrial px-4 py-3 text-xs font-bold text-charcoal hover:bg-industrial-hover transition-colors"
            >
              <FileDown className="h-4 w-4" />
              PDF Report
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Delete Result
            </button>
          </div>
        </div>
      </div>

      {/* Recalculate Modal */}
      {recalcOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-panel-dark border border-ivory-200">
            <h3 className="font-display text-xl font-bold text-charcoal">Recalculate Calibration</h3>
            <p className="text-xs text-mutedgrey-dark mt-1">Adjust known dimensions, height, or weight inputs and re-run OpenCV dimensioning.</p>
            <form onSubmit={handleRecalculate} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Calibration Mode</label>
                <select
                  value={recalcForm.reference_mode}
                  onChange={(e) => setRecalcForm({ ...recalcForm, reference_mode: e.target.value })}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                >
                  <option value="auto">Auto-Detect Reference Card (fallback manual)</option>
                  <option value="card">Force Reference Card (8.56 × 5.40 cm)</option>
                  <option value="manual">Manual Known Dimension</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Known Length / Width</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={recalcForm.known_dimension_value}
                    onChange={(e) => setRecalcForm({ ...recalcForm, known_dimension_value: e.target.value })}
                    placeholder="e.g. 32.5"
                    className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Unit</label>
                  <select
                    value={recalcForm.known_dimension_unit}
                    onChange={(e) => setRecalcForm({ ...recalcForm, known_dimension_unit: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                  >
                    <option value="cm">cm</option>
                    <option value="mm">mm</option>
                    <option value="in">in</option>
                    <option value="m">m</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Known Height (optional)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={recalcForm.known_height_value}
                    onChange={(e) => setRecalcForm({ ...recalcForm, known_height_value: e.target.value })}
                    placeholder="e.g. 14.0"
                    className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Actual Weight kg (optional)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.01"
                    value={recalcForm.user_weight_kg}
                    onChange={(e) => setRecalcForm({ ...recalcForm, user_weight_kg: e.target.value })}
                    placeholder="e.g. 2.4"
                    className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setRecalcOpen(false)} className="rounded-xl border border-ivory-300 px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={recalculating} className="inline-flex items-center gap-2 rounded-xl bg-industrial px-5 py-2 text-sm font-bold text-charcoal hover:bg-industrial-hover disabled:opacity-60">
                  {recalculating && <Loader2 className="h-4 w-4 animate-spin" />}
                  Run Recalculation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDelete}
        title="Delete Measurement Record"
        description={`Permanently delete ${measurement.package.package_code} (${measurement.package.package_name}) and its associated analysis images?`}
        confirmLabel="Delete Permanently"
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  );
};
