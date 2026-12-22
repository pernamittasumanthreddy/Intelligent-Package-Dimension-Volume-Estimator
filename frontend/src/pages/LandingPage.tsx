import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Camera,
  Check,
  ChevronDown,
  Compass,
  Cpu,
  FileDown,
  Layers,
  Maximize2,
  Package,
  Ruler,
  ScanLine,
  ShieldCheck,
  Sliders,
  Sparkles,
  Truck,
} from 'lucide-react';
import heroWarehouse from '../assets/hero-warehouse.jpg';
import samplePackage from '../assets/sample-package.jpg';
import { Logo } from '../components/Logo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { PackageBox3D } from '../three-dimensional/PackageBox3D';
import { fadeUp, INDUSTRIAL_EASE, staggerContainer } from '../animations/motion';
import { useLanguage } from '../i18n/LanguageContext';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Camera,
    title: 'Capture & Upload',
    desc: 'Upload a JPG, PNG, or WEBP parcel photo alongside a calibration card or one known edge dimension. Add a side view for higher height precision.',
  },
  {
    step: '02',
    icon: ScanLine,
    title: 'OpenCV Preprocessing',
    desc: 'Quality checks validate blur and exposure, followed by bilateral denoising, CLAHE contrast enhancement, shadow-aware segmentation, and Canny edge extraction.',
  },
  {
    step: '03',
    icon: Ruler,
    title: 'Scale Calibration',
    desc: 'Automatic ID-1 fiducial card detection or your manual measurement establishes exact pixels-per-centimetre before any real-world numbers are reported.',
  },
  {
    step: '04',
    icon: Box,
    title: '3D Volume & Classification',
    desc: 'Computes L × W × H volume (cm³ & litres), dimensional weight, shipping class, interactive 3D preview, confidence score, and a downloadable PDF report.',
  },
];

const FEATURES = [
  {
    icon: Compass,
    title: 'Reference-Card Calibration',
    desc: 'Detects standard ID-1 or PackVision charcoal-orange cards to lock pixel-to-centimetre scale without external APIs.',
    tag: 'Metric Lock',
  },
  {
    icon: Layers,
    title: 'Multi-View Height Fusion',
    desc: 'Combine top and side photographs so height is measured from real contour geometry rather than guessed.',
    tag: 'Stereo Cue',
  },
  {
    icon: Cpu,
    title: 'Local ML Package Classifier',
    desc: 'Identifies corrugated boxes, shipping cartons, mailers, poly bags, tubes, and wooden crates using an on-device model.',
    tag: 'Offline AI',
  },
  {
    icon: Maximize2,
    title: 'Interactive 3D Visualizer',
    desc: 'Inspect proportional parcel geometry with live animated length, width, and height axis indicators in Three.js.',
    tag: 'WebGL 3D',
  },
  {
    icon: Truck,
    title: 'Configurable Shipping Classes',
    desc: 'Maps parcels into Small, Medium, Large, and Extra Large classes using transparent dimension and volume rules.',
    tag: 'Carrier Ready',
  },
  {
    icon: FileDown,
    title: 'Instant PDF Reports',
    desc: 'Export industrial measurement sheets embedding the annotated CV overlay, calibration scale, and volume breakdown.',
    tag: 'ReportLab',
  },
];

const SUPPORTED_TYPES = [
  { name: 'Corrugated Box', typical: '35 × 25 × 20 cm', use: 'Standard fulfillment & retail orders' },
  { name: 'Shipping Carton', typical: '50 × 40 × 35 cm', use: 'Master cartons & B2B warehouse freight' },
  { name: 'Mailer Box', typical: '24 × 18 × 8 cm', use: 'Subscription kits & flat e-commerce' },
  { name: 'Poly Bag / Envelope', typical: '30 × 22 × 5 cm', use: 'Apparel & soft courier satchels' },
  { name: 'Cylindrical Tube', typical: '65 × 10 × 10 cm', use: 'Posters, blueprints & rolled goods' },
  { name: 'Wooden Crate', typical: '85 × 60 × 55 cm', use: 'Industrial equipment & export cargo' },
];

const FAQS = [
  {
    q: 'Can PackVision AI measure a package from a single ordinary photo without any reference?',
    a: 'No — and we never pretend otherwise. A single uncalibrated photograph loses absolute depth and scale. PackVision AI detects your package contour, then requests either a calibration/ID card beside the parcel or one known dimension before outputting real-world centimetres.',
  },
  {
    q: 'Does the application rely on paid cloud APIs or external vision services?',
    a: 'Never. All preprocessing, OpenCV contour detection, reference calibration, package type classification, database persistence, and PDF generation run 100% locally inside your self-hosted stack.',
  },
  {
    q: 'How is height estimated accurately?',
    a: 'For best results, upload a second side-view image or enter the known height. When only a single three-quarter view is supplied, PackVision uses oblique geometric estimation and clearly marks the uncertainty percentage and height source.',
  },
  {
    q: 'Can PackVision calculate weight from a photo alone?',
    a: 'No. Visual size cannot reveal interior density. PackVision calculates dimensional (volumetric) weight from volume ÷ 5000, and assigns an approximate weight category only when you enter actual weight or select a content density profile.',
  },
  {
    q: 'What image formats and quality are recommended?',
    a: 'Upload JPG, JPEG, PNG, or WEBP files up to 12 MB. Place the parcel on a clean, contrasting surface with steady focus and even lighting. Our pipeline automatically rejects blurry, dark, or overexposed captures with actionable guidance.',
  },
];

export const LandingPage: React.FC = () => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoMode, setDemoMode] = useState<'card' | 'manual'>('card');

  return (
    <div className="min-h-screen bg-ivory text-charcoal overflow-x-clip">
      {/* Top Editorial Navigation */}
      <header className="fixed top-0 inset-x-0 z-40 border-b border-white/10 bg-charcoal/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="PackVision AI Home">
            <Logo theme="dark" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ivory/80">
            <a href="#how-it-works" className="hover:text-industrial transition-colors">{t('nav.workflow')}</a>
            <a href="#features" className="hover:text-industrial transition-colors">{t('nav.capabilities')}</a>
            <a href="#demo" className="hover:text-industrial transition-colors">{t('nav.demo')}</a>
            <a href="#supported" className="hover:text-industrial transition-colors">{t('nav.packages')}</a>
            <a href="#faq" className="hover:text-industrial transition-colors">{t('nav.faq')}</a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher theme="dark" />
            <Link
              to="/signin"
              className="hidden sm:inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium text-ivory/90 hover:text-industrial transition-colors"
            >
              {t('nav.signIn')}
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-xl bg-industrial px-4 py-2 text-sm font-semibold text-charcoal hover:bg-industrial-hover transition-all shadow-industrial"
            >
              {t('nav.startMeasuring')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* SECTION 1: HERO */}
      <section className="relative min-h-[96vh] flex items-center bg-charcoal pt-20 pb-16 overflow-hidden">
        {/* Background Logistics Photography */}
        <img
          src={heroWarehouse}
          alt="Modern industrial package measurement workbench with corrugated box, steel caliper, scale, and measuring tape"
          className="absolute inset-0 h-full w-full object-cover object-right opacity-55"
        />
        {/* Translucent charcoal overlay + moving measurement grid */}
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/88 to-charcoal/55" />
        <div className="absolute inset-0 industrial-grid-dark opacity-70 pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: INDUSTRIAL_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-industrial/40 bg-industrial/10 px-3.5 py-1.5 text-xs font-semibold text-industrial mb-6"
            >
              <span className="h-2 w-2 rounded-full bg-industrial animate-pulse" />
              <span className="num-mono uppercase tracking-[0.14em]">{t('hero.badge')}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: INDUSTRIAL_EASE }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ivory leading-[1.05]"
            >
              {t('hero.titleLine1')}
              <br />
              <span className="text-industrial">{t('hero.titleLine2')}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: INDUSTRIAL_EASE }}
              className="mt-6 max-w-xl text-base sm:text-lg text-ivory/75 leading-relaxed"
            >
              {t('hero.subtitle')}
            </motion.p>

            {/* Primary CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: INDUSTRIAL_EASE }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-industrial px-7 py-3.5 text-sm font-bold text-charcoal hover:bg-industrial-hover transition-all shadow-industrial hover:-translate-y-0.5"
              >
                {t('nav.startMeasuring')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-2xl border border-ivory/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-ivory hover:bg-white/10 hover:border-ivory/45 transition-all"
              >
                {t('nav.exploreFeatures')}
              </a>
            </motion.div>

            {/* Animated Measurement Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.36 }}
              className="mt-12 grid grid-cols-3 gap-5 max-w-lg border-t border-white/10 pt-6"
            >
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-ivory">
                  <AnimatedCounter value={7} suffix=" Steps" />
                </p>
                <p className="num-mono text-[10px] uppercase tracking-[0.14em] text-mutedgrey mt-1">CV Pipeline</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-industrial">
                  <AnimatedCounter value={92.4} decimals={1} suffix="%" />
                </p>
                <p className="num-mono text-[10px] uppercase tracking-[0.14em] text-mutedgrey mt-1">Type Classifier F1</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-ivory">
                  <AnimatedCounter value={0} prefix="$" />
                </p>
                <p className="num-mono text-[10px] uppercase tracking-[0.14em] text-mutedgrey mt-1">External API Fees</p>
              </div>
            </motion.div>
          </div>

          {/* Right Interactive 3D Cardboard Box + Floating Dimension Indicators */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: INDUSTRIAL_EASE }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-3xl border border-white/12 bg-charcoal-900/55 backdrop-blur-md p-4 sm:p-5 shadow-panel-dark">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="num-mono text-[10px] uppercase tracking-[0.16em] text-ivory/80">
                    LIVE 3D PREVIEW · MOVE CURSOR
                  </span>
                </div>
                <span className="num-mono text-[10px] text-industrial">REF LOCKED</span>
              </div>

              <PackageBox3D
                lengthCm={34.2}
                widthCm={22.8}
                heightCm={15.6}
                mouseReactive
                interactiveOrbit={false}
                showLabels
                className="h-[320px] sm:h-[360px] w-full"
              />

              {/* Floating measurement summary strip */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
                <div className="rounded-xl bg-white/5 px-2 py-2">
                  <p className="num-mono text-[10px] text-mutedgrey">VOLUME</p>
                  <p className="num-mono text-sm font-semibold text-ivory">12.16 L</p>
                </div>
                <div className="rounded-xl bg-white/5 px-2 py-2">
                  <p className="num-mono text-[10px] text-mutedgrey">CLASS</p>
                  <p className="num-mono text-sm font-semibold text-industrial">Medium</p>
                </div>
                <div className="rounded-xl bg-white/5 px-2 py-2">
                  <p className="num-mono text-[10px] text-mutedgrey">CONF.</p>
                  <p className="num-mono text-sm font-semibold text-emerald-400">88%</p>
                </div>
              </div>
            </div>

            {/* Subtle floating telemetry chip */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-2.5 absolute -left-8 bottom-14 rounded-2xl border border-white/15 bg-charcoal/95 px-3.5 py-2.5 shadow-panel-dark"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <div className="leading-tight">
                <p className="num-mono text-[10px] text-mutedgrey uppercase">Calibration</p>
                <p className="num-mono text-xs font-semibold text-ivory">28.48 px / cm</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: HOW PACKVISION WORKS */}
      <section id="how-it-works" className="py-24 bg-ivory industrial-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="max-w-2xl"
          >
            <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial font-semibold">
              01 / Methodology
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-charcoal">
              How PackVision Works
            </h2>
            <p className="mt-3 text-base text-mutedgrey-dark leading-relaxed">
              Four transparent computer-vision stages turn a raw warehouse snapshot into calibrated shipping metrics — never inventing precision from uncalibrated pixels.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={staggerContainer}
            className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  variants={fadeUp}
                  className="group rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel hover:border-industrial/60 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-charcoal text-industrial group-hover:bg-industrial group-hover:text-charcoal transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="num-mono text-xs font-bold text-mutedgrey">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-mutedgrey-dark leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* SECTION 3: FEATURES & CAPABILITIES */}
      <section id="features" className="py-24 bg-charcoal text-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
              className="max-w-2xl"
            >
              <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial font-semibold">
                02 / Capabilities
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Engineered for real warehouse workflows.
              </h2>
            </motion.div>
            <p className="num-mono text-xs text-mutedgrey uppercase tracking-[0.14em]">
              OpenCV · NumPy · Scikit-learn · PyTorch · Three.js
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  custom={idx * 0.05}
                  variants={fadeUp}
                  className="rounded-3xl border border-white/10 bg-charcoal-700/70 p-6 hover:border-industrial/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-industrial/15 text-industrial">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="num-mono text-[10px] uppercase tracking-[0.14em] rounded-full border border-white/15 px-2.5 py-0.5 text-ivory/75">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-ivory">{feat.title}</h3>
                  <p className="mt-2 text-sm text-ivory/70 leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: CALIBRATION DEMONSTRATION */}
      <section id="demo" className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="lg:col-span-6 relative"
          >
            <div className="relative overflow-hidden rounded-3xl border border-ivory-300 shadow-panel bg-ivory">
              <img
                src={samplePackage}
                alt="Corrugated shipping box photographed beside a charcoal and orange calibration reference card"
                className="w-full aspect-[4/3] object-cover"
              />
              {/* Subtle animated overlay rectangle highlighting calibration workflow */}
              <div className="absolute top-4 left-4 rounded-xl bg-charcoal/90 backdrop-blur-sm px-3 py-1.5 border border-white/15">
                <span className="num-mono text-[11px] font-semibold text-ivory">
                  {demoMode === 'card' ? 'AUTO CARD LOCK · 8.56 × 5.40 cm' : 'MANUAL EDGE · USER DIMENSION'}
                </span>
              </div>
              <motion.div
                animate={{ opacity: [0.35, 0.85, 0.35] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute bottom-4 right-4 rounded-xl bg-industrial px-3 py-1.5 text-charcoal shadow-industrial"
              >
                <span className="num-mono text-[11px] font-bold">
                  {demoMode === 'card' ? '28.48 px/cm VERIFIED' : 'SCALE READY'}
                </span>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="lg:col-span-6"
          >
            <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial font-semibold">
              03 / Honest Measurement
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-charcoal">
              No fake precision. Always calibrated to reality.
            </h2>
            <p className="mt-4 text-mutedgrey-dark leading-relaxed">
              Ordinary single images cannot recover metric depth alone. Choose how you anchor scale before PackVision publishes real-world dimensions and confidence scores.
            </p>

            {/* Toggle Tabs */}
            <div className="mt-6 inline-flex rounded-2xl bg-ivory p-1.5 border border-ivory-300">
              <button
                type="button"
                onClick={() => setDemoMode('card')}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  demoMode === 'card' ? 'bg-charcoal text-ivory shadow-sm' : 'text-mutedgrey-dark hover:text-charcoal'
                }`}
              >
                Reference Card Mode
              </button>
              <button
                type="button"
                onClick={() => setDemoMode('manual')}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  demoMode === 'manual' ? 'bg-charcoal text-ivory shadow-sm' : 'text-mutedgrey-dark hover:text-charcoal'
                }`}
              >
                Known Edge Mode
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-ivory p-5 border border-ivory-200 space-y-3">
              {(demoMode === 'card'
                ? [
                    'Place any ISO ID-1 card or PackVision fiducial card flat beside the box.',
                    'OpenCV isolates the card contour and locks exact pixel-to-centimetre scale.',
                    'Add a second side-view capture to upgrade height estimation from oblique to measured.',
                  ]
                : [
                    'Enter one known edge measurement (Length or Width) in cm, mm, inches, or metres.',
                    'PackVision normalizes units automatically and computes the proportional opposite axis.',
                    'Supply optional actual weight or content type to unlock weight category guidance.',
                  ]
              ).map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-charcoal">
                  <Check className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <Link
              to="/signup"
              className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-charcoal px-6 py-3 text-sm font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-all"
            >
              Try With Sample Photo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* SECTION 5: SUPPORTED PACKAGE TYPES */}
      <section id="supported" className="py-24 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial font-semibold">
              04 / Taxonomy
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-charcoal">
              Supported Package Types
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SUPPORTED_TYPES.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-ivory-300 bg-white p-5 hover:border-industrial/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Package className="h-5 w-5 text-industrial" />
                    <h3 className="font-bold text-charcoal">{t.name}</h3>
                  </div>
                  <span className="num-mono text-[11px] rounded-full bg-ivory px-2.5 py-0.5 text-mutedgrey-dark">
                    {t.typical}
                  </span>
                </div>
                <p className="mt-3 text-sm text-mutedgrey-dark">{t.use}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: WHY PACKVISION */}
      <section className="py-24 bg-charcoal-900 text-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial font-semibold">
              05 / Why PackVision
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Built like industrial instrumentation, not a generic dashboard.
            </h2>
            <p className="mt-4 text-ivory/70 leading-relaxed">
              Every measurement persists in PostgreSQL with full auditability: original photo, CV overlay, scale factor, height source, model version, and downloadable PDF sheet.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: ShieldCheck, title: 'Strict Privacy & RBAC', desc: 'Customers only access their own records. JWT rotation, file verification, and admin governance included.' },
              { icon: Sliders, title: 'Configurable Thresholds', desc: 'Shipping categories Small through Extra Large follow transparent dimension and volume rules.' },
              { icon: Sparkles, title: 'Zero External Lock-in', desc: 'No paid API keys, no external image uploads — deploy locally or via Docker Compose.' },
              { icon: FileDown, title: 'Audit-Ready Reporting', desc: 'Download crisp ReportLab PDF certificates directly from any completed measurement.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-charcoal p-5">
                  <Icon className="h-5 w-5 text-industrial mb-3" />
                  <h3 className="font-semibold text-ivory">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-ivory/65 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: FAQ */}
      <section id="faq" className="py-24 bg-ivory">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial font-semibold">
              06 / Clarity
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-charcoal">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-ivory-300 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-charcoal hover:text-industrial transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-mutedgrey transition-transform ${isOpen ? 'rotate-180 text-industrial' : ''}`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-sm text-mutedgrey-dark leading-relaxed border-t border-ivory-200 pt-3">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: FOOTER */}
      <footer className="bg-charcoal text-ivory border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col md:flex-row justify-between gap-10">
            <div className="max-w-sm">
              <Logo theme="dark" />
              <p className="mt-4 text-sm text-ivory/65 leading-relaxed">
                Intelligent Package Dimension &amp; Volume Estimator built with OpenCV, scikit-learn, Django REST Framework, PostgreSQL, React, and Three.js.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div>
                <p className="num-mono text-[10px] uppercase tracking-[0.16em] text-mutedgrey mb-3">Platform</p>
                <ul className="space-y-2 text-ivory/80">
                  <li><a href="#how-it-works" className="hover:text-industrial">Workflow</a></li>
                  <li><a href="#features" className="hover:text-industrial">Capabilities</a></li>
                  <li><a href="#demo" className="hover:text-industrial">Calibration Demo</a></li>
                </ul>
              </div>
              <div>
                <p className="num-mono text-[10px] uppercase tracking-[0.16em] text-mutedgrey mb-3">Access</p>
                <ul className="space-y-2 text-ivory/80">
                  <li><Link to="/signin" className="hover:text-industrial">Sign In</Link></li>
                  <li><Link to="/signup" className="hover:text-industrial">Create Account</Link></li>
                  <li><Link to="/dashboard" className="hover:text-industrial">Dashboard</Link></li>
                </ul>
              </div>
              <div>
                <p className="num-mono text-[10px] uppercase tracking-[0.16em] text-mutedgrey mb-3">Architecture</p>
                <ul className="space-y-2 text-ivory/70 text-xs num-mono">
                  <li>OpenCV 5.1 Engine</li>
                  <li>Local ML Classifier</li>
                  <li>Zero Paid APIs</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-2 text-xs text-mutedgrey">
            <span>© {new Date().getFullYear()} PackVision AI. All measurements are calibrated estimates.</span>
            <span className="num-mono">INDUSTRIAL LOGISTICS EDITION</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
