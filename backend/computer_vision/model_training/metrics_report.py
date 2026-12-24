"""Per-class classification report formatter for model evaluation APIs."""
from typing import Dict, List
from sklearn.metrics import precision_recall_fscore_support


def build_per_class_report(y_true, y_pred, labels: List[str]) -> List[Dict[str, object]]:
    prec, rec, f1, sup = precision_recall_fscore_support(
        y_true, y_pred, labels=list(range(len(labels))), zero_division=0
    )
    return [
        {
            'label': labels[i],
            'precision': round(float(prec[i]), 4),
            'recall': round(float(rec[i]), 4),
            'f1': round(float(f1[i]), 4),
            'support': int(sup[i]),
        }
        for i in range(len(labels))
    ]
