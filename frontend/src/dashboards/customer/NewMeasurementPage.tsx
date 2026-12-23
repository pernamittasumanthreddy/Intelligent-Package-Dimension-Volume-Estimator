import React, { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  FileDown,
  HelpCircle,
  ImagePlus,
  Info,
  Loader2,
  Ruler,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { extractErrorMessage, measurementApi } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { CalibrationGuideModal } from '../../components/CalibrationGuideModal';
import samplePackage from '../../assets/sample-package.jpg';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 12 * 1024 * 1024;

const PIPELINE_STAGES = [
  'Uploading & validating image integrity',
  'Preprocessing, denoising & CLAHE enhancement',
  'Segmenting foreground & detecting contours',
  'Locking reference calibration scale',
  'Estimating L × W × H dimensions',
  'Calculating volume & shipping category',
  'Rendering CV overlay & saving record',
];

export const NewMeasurementPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const primaryInputRef = useRef<HTMLInputElement>(null);
  const sideInputRef = useRef<HTMLInputElement>(null);

  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [primaryPreview, setPrimaryPreview] = useState<string | null>(null);
  const [useSample, setUseSample] = useState(false);

  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [extraPreviews, setExtraPreviews] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const [form, setForm] = useState({
    package_name: '',
    package_type: 'Auto Detect',
    reference_mode: 'auto',
    known_dimension_value: '',
    known_dimension_unit: 'cm',
    known_dimension_axis: 'length',
    known_height_value: '',
    known_height_unit: 'cm',
    user_weight_kg: '',
    content_density_key: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [error, setError] = useState('');

  const handleSelectPrimary = useCallback((file: File | undefined) => {
    if (!file) return;
    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported format. Please upload JPG, JPEG, PNG, or WEBP.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image exceeds the 12 MB maximum upload limit.');
      return;
    }
    setUseSample(false);
    setPrimaryFile(file);
    setPrimaryPreview(URL.createObjectURL(file));
    if (!form.package_name) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setForm((prev) => ({ ...prev, package_name: cleanName }));
    }
  }, [form.package_name]);

  const handleAddSideViews = (files: FileList | null) => {
    if (!files) return;
    const valid: File[] = [];
    const urls: string[] = [];
    for (let i = 0; i < Math.min(files.length, 4 - extraFiles.length); i++) {
      const f = files[i];
      if (!ALLOWED_TYPES.includes(f.type) || f.size > MAX_BYTES) continue;
      valid.push(f);
      urls.push(URL.createObjectURL(f));
    }
    setExtraFiles((prev) => [...prev, ...valid]);
    setExtraPreviews((prev) => [...prev, ...urls]);
  };

  const removePrimary = () => {
    setPrimaryFile(null);
    setPrimaryPreview(null);
    setUseSample(false);
    if (primaryInputRef.current) primaryInputRef.current.value = '';
  };

  const removeSide = (idx: number) => {
    setExtraFiles((prev) => prev.filter((_, i) => i !== idx));
    setExtraPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const activateSample = () => {
    setError('');
    setPrimaryFile(null);
    setPrimaryPreview(samplePackage);
    setUseSample(true);
    setForm((prev) => ({
      ...prev,
      package_name: prev.package_name || 'Studio Kraft Calibration Sample',
      reference_mode: 'auto',
    }));
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    handleSelectPrimary(e.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!primaryFile && !useSample) {
      setError('Please upload a package image or select the sample calibration box.');
      return;
    }

    if (form.reference_mode === 'manual' && !form.known_dimension_value) {
      setError('Enter a known reference dimension (e.g., length or width) when using manual calibration.');
      return;
    }

    setSubmitting(true);
    setUploadPct(0);
    setActiveStage(0);

    const stageTimer = setInterval(() => {
      setActiveStage((prev) => (prev < PIPELINE_STAGES.length - 1 ? prev + 1 : prev));
    }, 650);

    try {
      const fd = new FormData();
      if (primaryFile) {
        fd.append('image', primaryFile);
      } else if (useSample) {
        fd.append('use_sample', 'true');
      }
      extraFiles.forEach((f) => fd.append('additional_images', f));

      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v != null) fd.append(k, String(v));
      });

      const result = await measurementApi.analyze(fd, setUploadPct);
      setActiveStage(PIPELINE_STAGES.length - 1);
      toast(
        result.processing_status === 'completed'
          ? 'Package measured successfully!'
          : 'Analysis complete — review calibration guidance.',
        result.processing_status === 'completed' ? 'success' : 'warning'
      );
      navigate(`/measurements/${result.id}`);
    } catch (err) {
      setError(extractErrorMessage(err, 'Analysis failed. Please verify the image and retry.'));
    } finally {
      clearInterval(stageTimer);
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="New Package Measurement"
      subtitle="Upload a parcel photograph with a calibration card or known reference dimension."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs font-semibold text-charcoal hover:border-industrial transition-colors"
          >
            <HelpCircle className="h-4 w-4 text-industrial" />
            <span className="hidden sm:inline">Guide</span>
          </button>
          <a
            href="/api/reports/calibration-card/pdf/"
            download="PackVision-Calibration-Card-ID1.pdf"
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-industrial transition-colors"
          >
            <FileDown className="h-4 w-4 text-industrial" />
            <span className="hidden sm:inline">Calibration Card PDF</span>
          </a>
        </div>
      }
    >
      <form onSubmit={handleAnalyze} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Upload Workspace */}
        <div className="lg:col-span-7 space-y-5">
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Primary Image Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={`relative rounded-3xl border-2 border-dashed transition-all overflow-hidden ${
              dragActive
                ? 'border-industrial bg-industrial-soft/40'
                : 'border-ivory-300 bg-white hover:border-industrial/60'
            } shadow-panel`}
          >
            <input
              ref={primaryInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(e) => handleSelectPrimary(e.target.files?.[0])}
              className="hidden"
            />

            {primaryPreview ? (
              <div className="relative">
                <img
                  src={primaryPreview}
                  alt="Package preview"
                  className="w-full max-h-[380px] object-contain bg-charcoal-900"
                />
                <div className="absolute top-4 left-4 rounded-xl bg-charcoal/90 px-3 py-1.5 text-xs font-semibold text-ivory">
                  {useSample ? 'Bundled Calibration Sample' : primaryFile?.name}
                </div>
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => primaryInputRef.current?.click()}
                    className="rounded-xl bg-white/95 px-3.5 py-2 text-xs font-semibold text-charcoal shadow hover:bg-industrial transition-colors"
                  >
                    Replace Image
                  </button>
                  <button
                    type="button"
                    onClick={removePrimary}
                    className="rounded-xl bg-red-600/95 p-2 text-white shadow hover:bg-red-700"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-10 sm:p-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-charcoal text-industrial mb-5">
                  <Upload className="h-7 w-7" />
                </div>
                <h2 className="font-display text-xl font-bold text-charcoal">
                  Drop your package image here
                </h2>
                <p className="mt-1.5 text-sm text-mutedgrey-dark max-w-md mx-auto">
                  Supports JPG, JPEG, PNG, and WEBP (max 12 MB). Use a contrasting surface with steady focus and good lighting.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => primaryInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-all"
                  >
                    <Camera className="h-4 w-4" />
                    Browse / Camera Capture
                  </button>
                  <button
                    type="button"
                    onClick={activateSample}
                    className="inline-flex items-center gap-2 rounded-xl border border-industrial/40 bg-industrial-soft/60 px-4 py-2.5 text-sm font-semibold text-industrial-deep hover:bg-industrial hover:text-charcoal transition-all"
                  >
                    <Sparkles className="h-4 w-4" />
                    Try Sample Calibration Box
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Multi-View Side Uploads */}
          <div className="rounded-3xl border border-ivory-300 bg-white p-5 shadow-panel">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-charcoal">Additional Package Views (Optional)</h3>
                <p className="text-xs text-mutedgrey-dark">Upload a side view to measure height directly instead of estimating geometrically.</p>
              </div>
              <input
                ref={sideInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => handleAddSideViews(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                disabled={extraFiles.length >= 4}
                onClick={() => sideInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-xs font-semibold text-charcoal hover:border-industrial disabled:opacity-40"
              >
                <ImagePlus className="h-4 w-4 text-industrial" />
                Add View
              </button>
            </div>
            {extraPreviews.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-2">
                {extraPreviews.map((url, idx) => (
                  <div key={url} className="relative rounded-xl overflow-hidden border border-ivory-200 aspect-square bg-charcoal-900">
                    <img src={url} alt={`Side view ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeSide(idx)}
                      className="absolute top-1.5 right-1.5 rounded-lg bg-charcoal/80 p-1 text-ivory hover:bg-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Animated Upload & CV Progress */}
          {submitting && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-charcoal text-ivory p-6 shadow-panel-dark"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-industrial" />
                  <span className="font-semibold text-sm">Running OpenCV Measurement Pipeline</span>
                </div>
                <span className="num-mono text-xs text-industrial">{uploadPct}% Uploaded</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden mb-4">
                <motion.div
                  className="h-full bg-industrial rounded-full"
                  initial={{ width: '5%' }}
                  animate={{ width: `${Math.max(15, ((activeStage + 1) / PIPELINE_STAGES.length) * 100)}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
              <div className="space-y-1.5">
                {PIPELINE_STAGES.map((label, idx) => (
                  <div key={label} className={`flex items-center gap-2 text-xs ${idx <= activeStage ? 'text-ivory' : 'text-mutedgrey'}`}>
                    <CheckCircle2 className={`h-3.5 w-3.5 ${idx < activeStage ? 'text-emerald-400' : idx === activeStage ? 'text-industrial' : 'text-white/20'}`} />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Calibration & Metadata Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial">
              <Ruler className="h-4 w-4" />
              Calibration &amp; Package Details
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">
                Package Name
              </label>
              <input
                type="text"
                value={form.package_name}
                onChange={(e) => setForm({ ...form, package_name: e.target.value })}
                placeholder="e.g. Warehouse Carton #402"
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm focus:border-industrial focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">
                Package Type
              </label>
              <select
                value={form.package_type}
                onChange={(e) => setForm({ ...form, package_type: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm focus:border-industrial focus:outline-none"
              >
                <option value="Auto Detect">Auto Detect (Local ML Classifier)</option>
                <option value="Corrugated Box">Corrugated Box</option>
                <option value="Shipping Carton">Shipping Carton</option>
                <option value="Mailer Box">Mailer Box</option>
                <option value="Poly Bag / Envelope">Poly Bag / Envelope</option>
                <option value="Cylindrical Tube">Cylindrical Tube</option>
                <option value="Wooden Crate">Wooden Crate</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">
                Calibration Method
              </label>
              <select
                value={form.reference_mode}
                onChange={(e) => setForm({ ...form, reference_mode: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm focus:border-industrial focus:outline-none"
              >
                <option value="auto">Auto-Detect Reference Card (ID-1 / PackVision)</option>
                <option value="manual">Manual Known Reference Dimension</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">
                  Known {form.known_dimension_axis === 'width' ? 'Width' : 'Length'} {form.reference_mode === 'manual' ? '*' : '(Fallback)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={form.known_dimension_value}
                  onChange={(e) => setForm({ ...form, known_dimension_value: e.target.value })}
                  placeholder="e.g. 32.0"
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm focus:border-industrial focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Unit</label>
                <select
                  value={form.known_dimension_unit}
                  onChange={(e) => setForm({ ...form, known_dimension_unit: e.target.value })}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm focus:border-industrial focus:outline-none"
                >
                  <option value="cm">cm</option>
                  <option value="mm">mm</option>
                  <option value="in">in</option>
                  <option value="m">m</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">
                  Reference Axis
                </label>
                <select
                  value={form.known_dimension_axis}
                  onChange={(e) => setForm({ ...form, known_dimension_axis: e.target.value })}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                >
                  <option value="length">Longest Edge (Length)</option>
                  <option value="width">Shorter Edge (Width)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">
                  Known Height (Optional)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={form.known_height_value}
                  onChange={(e) => setForm({ ...form, known_height_value: e.target.value })}
                  placeholder="Improves volume"
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-ivory-200">
              <p className="text-xs font-semibold text-charcoal mb-2 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-industrial" />
                Optional Weight Category Inputs
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  step="0.1"
                  min="0.01"
                  value={form.user_weight_kg}
                  onChange={(e) => setForm({ ...form, user_weight_kg: e.target.value })}
                  placeholder="Weight (kg)"
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                />
                <select
                  value={form.content_density_key}
                  onChange={(e) => setForm({ ...form, content_density_key: e.target.value })}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                >
                  <option value="">Content profile...</option>
                  <option value="empty_or_foam">Empty / Foam</option>
                  <option value="apparel_textiles">Apparel / Textiles</option>
                  <option value="consumer_goods">Consumer Goods</option>
                  <option value="electronics">Electronics</option>
                  <option value="books_paper">Books / Paper</option>
                  <option value="dense_hardware">Dense Hardware</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-industrial px-5 py-3.5 text-sm font-bold text-charcoal hover:bg-industrial-hover transition-all shadow-industrial disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Package...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Run Computer Vision Analysis
                </>
              )}
            </button>
          </div>
        </div>
      </form>
      <CalibrationGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </DashboardLayout>
  );
};
