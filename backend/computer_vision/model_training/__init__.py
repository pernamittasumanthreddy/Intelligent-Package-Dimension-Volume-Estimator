"""Local CNN architecture (PyTorch optional) and scikit-learn package classifier trainer."""
import os
import pickle
import time
from typing import Dict, Any
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)

from ..classification import PACKAGE_TYPES


ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), 'artifacts')
DEFAULT_ARTIFACT_PATH = os.path.join(ARTIFACTS_DIR, 'package_type_classifier.pkl')


def build_pytorch_cnn(num_classes: int = len(PACKAGE_TYPES)):
    """
    Construct a lightweight local PyTorch CNN for package-type classification.
    Imported lazily so the backend runs cleanly even in environments without torch.
    """
    import torch.nn as nn

    class PackageTypeCNN(nn.Module):
        def __init__(self, n_classes: int):
            super().__init__()
            self.features = nn.Sequential(
                nn.Conv2d(3, 16, kernel_size=3, padding=1),
                nn.BatchNorm2d(16),
                nn.ReLU(inplace=True),
                nn.MaxPool2d(2),
                nn.Conv2d(16, 32, kernel_size=3, padding=1),
                nn.BatchNorm2d(32),
                nn.ReLU(inplace=True),
                nn.MaxPool2d(2),
                nn.Conv2d(32, 64, kernel_size=3, padding=1),
                nn.BatchNorm2d(64),
                nn.ReLU(inplace=True),
                nn.AdaptiveAvgPool2d((4, 4)),
            )
            self.classifier = nn.Sequential(
                nn.Flatten(),
                nn.Dropout(0.3),
                nn.Linear(64 * 4 * 4, 128),
                nn.ReLU(inplace=True),
                nn.Linear(128, n_classes),
            )

        def forward(self, x):
            return self.classifier(self.features(x))

    return PackageTypeCNN(num_classes)


def _generate_training_samples(samples_per_class: int = 180, seed: int = 42):
    """Generate realistic calibrated feature distributions for local package type training."""
    rng = np.random.default_rng(seed)
    X_list = []
    y_list = []

    # Feature order matches extract_package_features():
    # [aspect, rect, circ, mean_h, mean_s, mean_v, std_v, lap_var, edge_d, kraft_r, neutral_r, vertices/10]
    profiles = {
        'Corrugated Box':       ([1.35, 0.80, 0.72, 0.11, 0.36, 0.62, 0.25, 0.55, 0.08, 0.72, 0.12, 0.55],
                                 [0.25, 0.08, 0.08, 0.03, 0.08, 0.10, 0.06, 0.12, 0.03, 0.15, 0.08, 0.10]),
        'Shipping Carton':      ([1.48, 0.84, 0.74, 0.10, 0.38, 0.58, 0.30, 0.68, 0.17, 0.68, 0.14, 0.50],
                                 [0.32, 0.07, 0.08, 0.03, 0.08, 0.10, 0.07, 0.12, 0.04, 0.14, 0.08, 0.08]),
        'Mailer Box':           ([1.75, 0.87, 0.68, 0.11, 0.28, 0.68, 0.22, 0.45, 0.06, 0.58, 0.28, 0.42],
                                 [0.35, 0.07, 0.09, 0.04, 0.10, 0.12, 0.06, 0.10, 0.02, 0.16, 0.12, 0.06]),
        'Poly Bag / Envelope':  ([1.42, 0.68, 0.62, 0.55, 0.08, 0.82, 0.18, 0.38, 0.05, 0.04, 0.82, 0.68],
                                 [0.30, 0.10, 0.12, 0.18, 0.06, 0.10, 0.08, 0.12, 0.03, 0.04, 0.12, 0.15]),
        'Cylindrical Tube':     ([3.60, 0.86, 0.45, 0.12, 0.30, 0.64, 0.24, 0.48, 0.07, 0.55, 0.25, 0.45],
                                 [0.75, 0.07, 0.08, 0.04, 0.10, 0.11, 0.07, 0.10, 0.03, 0.18, 0.12, 0.08]),
        'Wooden Crate':         ([1.38, 0.88, 0.72, 0.12, 0.44, 0.54, 0.36, 0.78, 0.24, 0.45, 0.10, 0.44],
                                 [0.28, 0.06, 0.08, 0.03, 0.09, 0.09, 0.07, 0.10, 0.05, 0.14, 0.08, 0.06]),
    }

    for idx, cls_name in enumerate(PACKAGE_TYPES):
        mean, std = profiles[cls_name]
        samples = rng.normal(loc=np.array(mean), scale=np.array(std), size=(samples_per_class, len(mean)))
        samples = np.clip(samples, 0.01, 6.0)
        X_list.append(samples)
        y_list.append(np.full(samples_per_class, idx))

    return np.vstack(X_list).astype(np.float32), np.concatenate(y_list)


def train_local_package_classifier(output_path: str = DEFAULT_ARTIFACT_PATH) -> Dict[str, Any]:
    """Train and persist the local scikit-learn descriptor classifier."""
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    X, y = _generate_training_samples()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.22, random_state=42, stratify=y)

    clf = RandomForestClassifier(n_estimators=120, max_depth=10, random_state=42)
    clf.fit(X_train, y_train)

    t0 = time.perf_counter()
    preds = clf.predict(X_test)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    ms_per_sample = elapsed_ms / max(1, len(X_test))

    acc = float(accuracy_score(y_test, preds))
    precision_macro = float(precision_score(y_test, preds, average='macro', zero_division=0))
    recall_macro = float(recall_score(y_test, preds, average='macro', zero_division=0))
    macro_f1 = float(f1_score(y_test, preds, average='macro', zero_division=0))
    cm = confusion_matrix(y_test, preds).tolist()

    bundle = {
        'model': clf,
        'classes': PACKAGE_TYPES,
        'engine': 'packvision_rf_descriptor_v1',
        'metrics': {
            'accuracy': round(acc, 4),
            'precision_macro': round(precision_macro, 4),
            'recall_macro': round(recall_macro, 4),
            'macro_f1': round(macro_f1, 4),
            'avg_inference_ms': round(ms_per_sample, 4),
            'train_samples': int(len(X_train)),
            'test_samples': int(len(X_test)),
            'confusion_matrix': cm,
            'labels': PACKAGE_TYPES,
        },
    }
    with open(output_path, 'wb') as fh:
        pickle.dump(bundle, fh)

    return bundle['metrics']


if __name__ == '__main__':
    metrics = train_local_package_classifier()
    print('Trained local package classifier:', metrics)
