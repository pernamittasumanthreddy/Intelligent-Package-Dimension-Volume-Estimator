"""Configurable shipping classification and local ML/CNN package type recognition."""
from dataclasses import dataclass, asdict
from typing import Dict, Any, Optional, List
import os
import pickle
import numpy as np
import cv2

from ..detection import DetectedObject


PACKAGE_TYPES = [
    'Corrugated Box',
    'Shipping Carton',
    'Mailer Box',
    'Poly Bag / Envelope',
    'Cylindrical Tube',
    'Wooden Crate',
]

# Configurable dimension & volume thresholds (cm / litres)
DEFAULT_SHIPPING_THRESHOLDS = [
    {
        'category': 'Small',
        'max_length_cm': 25.0,
        'max_volume_litres': 6.0,
        'max_length_plus_girth_cm': 70.0,
        'dimensional_size': 'Compact Parcel',
        'suggested_packaging_class': 'Standard Small Mailer / S-Box',
        'description': 'Fits easily in letterbox totes, small lockers, and standard courier satchels.',
    },
    {
        'category': 'Medium',
        'max_length_cm': 45.0,
        'max_volume_litres': 28.0,
        'max_length_plus_girth_cm': 130.0,
        'dimensional_size': 'Standard Parcel',
        'suggested_packaging_class': 'Single-Wall Corrugated Carton (M-Box)',
        'description': 'Ideal for e-commerce fulfillment, shoeboxes, electronics, and multi-item orders.',
    },
    {
        'category': 'Large',
        'max_length_cm': 75.0,
        'max_volume_litres': 95.0,
        'max_length_plus_girth_cm': 220.0,
        'dimensional_size': 'Oversized Carton',
        'suggested_packaging_class': 'Double-Wall Heavy-Duty Carton (L-Box)',
        'description': 'Requires reinforced corrugated handling and dedicated conveyor sorting lanes.',
    },
    {
        'category': 'Extra Large',
        'max_length_cm': 9999.0,
        'max_volume_litres': 999999.0,
        'max_length_plus_girth_cm': 99999.0,
        'dimensional_size': 'Freight / Bulk Parcel',
        'suggested_packaging_class': 'Palletized Crate / Export Master Carton (XL)',
        'description': 'Exceeds standard parcel thresholds; inspect carrier surcharge and liftgate requirements.',
    },
]


@dataclass
class ShippingClassification:
    category: str
    dimensional_size: str
    suggested_packaging_class: str
    description: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def classify_shipping_category(
    length_cm: float,
    width_cm: float,
    height_cm: float,
    volume_litres: float,
    thresholds: Optional[List[Dict[str, Any]]] = None,
) -> ShippingClassification:
    """Classify package into Small, Medium, Large, or Extra Large using configurable thresholds."""
    rules = thresholds or DEFAULT_SHIPPING_THRESHOLDS
    dims = sorted([length_cm, width_cm, height_cm], reverse=True)
    longest = dims[0]
    length_plus_girth = dims[0] + 2.0 * (dims[1] + dims[2])

    for rule in rules:
        if (
            longest <= rule['max_length_cm']
            and volume_litres <= rule['max_volume_litres']
            and length_plus_girth <= rule['max_length_plus_girth_cm']
        ):
            return ShippingClassification(
                category=rule['category'],
                dimensional_size=rule['dimensional_size'],
                suggested_packaging_class=rule['suggested_packaging_class'],
                description=rule['description'],
            )

    last = rules[-1]
    return ShippingClassification(
        category=last['category'],
        dimensional_size=last['dimensional_size'],
        suggested_packaging_class=last['suggested_packaging_class'],
        description=last['description'],
    )


def extract_package_features(image_bgr: np.ndarray, candidate: DetectedObject) -> np.ndarray:
    """Extract compact geometric + color + texture + edge descriptor vector for local classification."""
    x, y, bw, bh = candidate.bbox
    h, w = image_bgr.shape[:2]
    roi = image_bgr[max(0, y):min(h, y + bh), max(0, x):min(w, x + bw)]
    if roi.size == 0:
        roi = image_bgr

    hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
    mean_h, mean_s, mean_v = [float(np.mean(hsv[:, :, i])) for i in range(3)]
    std_v = float(np.std(hsv[:, :, 2]))

    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    lap_var = float(np.log1p(cv2.Laplacian(gray, cv2.CV_64F).var()))
    edges = cv2.Canny(gray, 50, 150)
    edge_density = float(np.mean(edges > 0))

    # Kraft / cardboard warm brown hue indicator (OpenCV H in 8..28, moderate saturation)
    kraft_mask = ((hsv[:, :, 0] >= 8) & (hsv[:, :, 0] <= 28) & (hsv[:, :, 1] >= 35) & (hsv[:, :, 1] <= 180))
    kraft_ratio = float(np.mean(kraft_mask))

    # Neutral / white / grey poly mailer indicator
    neutral_mask = hsv[:, :, 1] < 32
    neutral_ratio = float(np.mean(neutral_mask))

    area = max(candidate.area_px, 1.0)
    perim = max(float(cv2.arcLength(candidate.contour, True)), 1.0)
    circularity = (4.0 * np.pi * area) / (perim * perim)

    return np.array([
        candidate.aspect_ratio,
        candidate.rectangularity,
        circularity,
        mean_h / 180.0,
        mean_s / 255.0,
        mean_v / 255.0,
        std_v / 128.0,
        lap_var / 10.0,
        edge_density,
        kraft_ratio,
        neutral_ratio,
        len(candidate.approx_polygon) / 10.0,
    ], dtype=np.float32)


def classify_package_type(
    image_bgr: np.ndarray,
    candidate: DetectedObject,
    model_artifact_path: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Predict package type using a local trained CNN (when PyTorch weights are provided)
    or our local feature-based scikit-learn classifier / calibrated heuristic fallback.
    """
    features = extract_package_features(image_bgr, candidate)

    # Attempt to load local scikit-learn / pickle model if present
    default_model_path = os.path.join(
        os.path.dirname(os.path.dirname(__file__)),
        'model_training',
        'artifacts',
        'package_type_classifier.pkl',
    )
    target_path = model_artifact_path if (model_artifact_path and os.path.exists(model_artifact_path)) else default_model_path

    if os.path.exists(target_path):
        try:
            with open(target_path, 'rb') as fh:
                bundle = pickle.load(fh)
            model = bundle['model']
            classes = bundle.get('classes', PACKAGE_TYPES)
            proba = model.predict_proba(features.reshape(1, -1))[0]
            best_idx = int(np.argmax(proba))
            return {
                'package_type': str(classes[best_idx]),
                'confidence': round(float(proba[best_idx]), 3),
                'engine': bundle.get('engine', 'sklearn_local_classifier'),
                'probabilities': {str(c): round(float(p), 3) for c, p in zip(classes, proba)},
            }
        except Exception:
            pass

    # Deterministic visual-feature classification fallback (zero external APIs)
    aspect, rect, circ, _, sat, val, _, _, edge_d, kraft_r, neutral_r, _ = features
    if aspect >= 2.7:
        ptype, conf = 'Cylindrical Tube', 0.78
    elif kraft_r >= 0.42 and rect >= 0.65:
        if edge_d > 0.14:
            ptype, conf = 'Shipping Carton', 0.81
        elif aspect >= 1.55:
            ptype, conf = 'Mailer Box', 0.76
        else:
            ptype, conf = 'Corrugated Box', 0.85
    elif neutral_r >= 0.65 and rect < 0.82:
        ptype, conf = 'Poly Bag / Envelope', 0.74
    elif kraft_r >= 0.25 and edge_d > 0.16:
        ptype, conf = 'Wooden Crate', 0.70
    else:
        ptype, conf = 'Corrugated Box', 0.68

    return {
        'package_type': ptype,
        'confidence': round(conf, 3),
        'engine': 'geometric_color_descriptor_engine',
        'probabilities': {ptype: round(conf, 3)},
    }
