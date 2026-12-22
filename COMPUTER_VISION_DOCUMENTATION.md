# Computer Vision Documentation — PackVision AI

All computer vision runs locally inside `backend/computer_vision/` using **OpenCV 5.1**, **NumPy**, and **Pillow**.

## 7-Step Pipeline (`pipeline.py`)

1. **Quality Validation (`preprocessing/`)**: Checks resolution (≥ 200 px short side), sharpness via Laplacian variance, mean brightness, and contrast. Unclear images return `unclear_image` with actionable guidance.
2. **Preprocessing (`preprocessing/`)**: Aspect-preserving resize (max 1024 px), bilateral denoising, LAB CLAHE contrast enhancement, Gaussian blur, and `[0, 1]` normalization.
3. **Segmentation & Detection (`segmentation/`, `detection/`)**: Estimates background color in LAB from border pixels, suppresses neutral drop shadows (`chroma_dist` check), combines Otsu color distance + closed Canny edges + optional GrabCut refinement, extracts ranked contours via `minAreaRect`, polygon approximation (`approxPolyDP`), and shape classification (including hexagonal cuboid 3/4 projections).
4. **Scale Calibration (`calibration/`)**:
   - **Auto Reference Card**: Detects dark charcoal rectangular cards relative to surface luminance, boosting confidence when industrial-orange fiducial markers are detected inside the card ROI (ISO ID-1 proportions: `8.56 × 5.398 cm`).
   - **Manual Known Dimension**: Accepts known Length or Width in `cm`, `mm`, `in`, or `m`.
   - **Uncalibrated Guard**: If neither exists, stops cleanly with `needs_calibration` and never invents centimetres.
5. **Dimension Estimation (`dimension_estimation/`)**: Applies perspective warp when a crisp 4-corner planar box is detected, fuses side-view contour ratio when multi-view photos exist, accepts direct user-provided height, or explicitly flags single-view oblique height uncertainty (`±14.5%`–`19%`).
6. **Volume & Conditional Weight (`volume_calculation/`)**: Exact `Volume = L × W × H` (`cm³` and litres), girth (`2×(W+H)`), dimensional weight (`V ÷ divisor`). Weight category is assigned **only** when the user provides actual weight or a content density profile.
7. **Classification & Visualization (`classification/`, `visualization/`)**: Maps package to DB-backed shipping tiers (`Small` → `Oversized`), predicts package type via local classifier, and renders an annotated overlay with frame-clamped dimension labels.
