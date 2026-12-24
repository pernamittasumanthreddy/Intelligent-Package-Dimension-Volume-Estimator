from computer_vision.model_training.metrics_report import build_per_class_report


def test_per_class_report():
    rows = build_per_class_report([0, 0, 1, 1], [0, 1, 1, 1], ['Box', 'Crate'])
    assert len(rows) == 2
    assert rows[0]['label'] == 'Box' and rows[0]['precision'] == 1.0
    assert rows[1]['recall'] == 1.0 and rows[1]['support'] == 2
