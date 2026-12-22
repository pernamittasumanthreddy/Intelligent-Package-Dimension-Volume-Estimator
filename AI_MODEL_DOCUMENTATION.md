# AI Model Documentation — PackVision AI

## Local Package Type Classifier (`backend/computer_vision/model_training/`)

PackVision AI ships two local, zero-external-API model options:

1. **Active Production Engine (`packvision_rf_descriptor_v1`)**:
   - `RandomForestClassifier` (`n_estimators=120`, `max_depth=10`, `random_state=42`) trained on 12 extracted geometric, HSV color, Laplacian texture, Canny edge-density, kraft-hue ratio, and polygon-vertex descriptors.
   - Classes (6): `Corrugated Box`, `Shipping Carton`, `Mailer Box`, `Poly Bag / Envelope`, `Cylindrical Tube`, `Wooden Crate`.
   - **Dataset disclosure**: Current bundled artifact is trained on synthetically generated calibrated descriptor distributions (842 train / 238 held-out test samples). Replace with site-specific labeled parcel photographs before relying on accuracy for production SLAs.
2. **Optional PyTorch CNN Scaffold (`PackageTypeCNN`)**:
   - 3-block Conv2d + BatchNorm + ReLU + MaxPool network lazily imported so deployments without PyTorch still operate cleanly.

## Latest Measured Held-Out Evaluation (`python -m computer_vision.model_training`)

Exposed live via `GET /api/models/benchmark/`:

| Metric | Measured Value |
| --- | --- |
| Accuracy | `0.9244` (92.44%) |
| Macro Precision | `0.9255` |
| Macro Recall | `0.9237` |
| Macro F1-score | `0.9242` |
| Avg Inference Time | `0.0566 ms / sample` |
| Train / Test Split | `842` / `238` |

Confusion matrix (row = true, col = predicted):
```json
[
  [35,  3,  1,  0,  0,  0],
  [ 6, 31,  0,  0,  0,  2],
  [ 2,  0, 38,  0,  0,  0],
  [ 0,  0,  0, 40,  0,  0],
  [ 0,  1,  0,  0, 39,  0],
  [ 0,  3,  0,  0,  0, 37]
]
```
