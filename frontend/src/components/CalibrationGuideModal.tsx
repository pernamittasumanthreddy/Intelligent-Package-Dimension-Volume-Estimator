import React from 'react';
import { CheckCircle2, FileDown, HelpCircle, X } from 'lucide-react';

interface CalibrationGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const GUIDE_ITEMS = [
  {
    title: 'Use a Reference Card or Known Edge',
    detail:
      'Place an ISO ID-1 card (8.56 × 5.40 cm) or the printable PackVision calibration card flat on the same surface beside the parcel, or enter one known edge length/width.',
  },
  {
    title: 'Contrast & Clean Surface',
    detail:
      'Shoot kraft cardboard against light concrete, white/ivory tables, or dark matte workbenches. Remove nearby clutter that could merge with the package contour.',
  },
  {
    title: 'Even, Diffuse Lighting',
    detail:
      'Avoid harsh directional shadows or direct flash glare across calibration card markers. Steady focus improves Canny edge detection and confidence scores.',
  },
  {
    title: 'Improve Height Accuracy with Side Views',
    detail:
      'Single-view photos estimate height geometrically from oblique perspective. Add a side-view image or enter known height to narrow uncertainty to ±5–7.5%.',
  },
  {
    title: 'Weight Category Needs User Input',
    detail:
      'Visual dimensions reveal volumetric weight (V ÷ divisor) only. Provide actual weight or a content density profile to compute approximate weight category.',
  },
];

export const CalibrationGuideModal: React.FC<CalibrationGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-charcoal/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Calibration & Photography Guide"
        className="w-full max-w-lg rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel-dark text-charcoal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-ivory-200 pb-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-industrial" />
            <div>
              <h2 className="font-display text-lg font-bold">Calibration &amp; Photography Guide</h2>
              <p className="text-xs text-mutedgrey-dark">Best practices for reliable OpenCV dimensioning</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="rounded-lg p-1 text-mutedgrey hover:text-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="mt-4 space-y-3">
          {GUIDE_ITEMS.map((item) => (
            <li key={item.title} className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-charcoal">{item.title}</p>
                <p className="text-xs text-mutedgrey-dark leading-relaxed">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-ivory-200">
          <a
            href="/api/reports/calibration-card/pdf/"
            download="PackVision-Calibration-Card-ID1.pdf"
            className="inline-flex items-center gap-1.5 rounded-xl bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal hover:bg-industrial transition-colors"
          >
            <FileDown className="h-4 w-4 text-industrial" />
            Download Printable Card PDF
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-charcoal px-4 py-2 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
