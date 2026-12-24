from computer_vision.detection.metrics import compute_bbox_center_distance, compute_bbox_iou


def test_bbox_metrics():
    assert compute_bbox_iou((0, 0, 10, 10), (0, 0, 10, 10)) == 1.0
    assert compute_bbox_iou((0, 0, 10, 10), (20, 20, 10, 10)) == 0.0
    assert compute_bbox_iou((0, 0, 10, 10), (5, 0, 10, 10)) == round(50 / 150, 4)
    assert compute_bbox_center_distance((0, 0, 10, 10), (3, 4, 10, 10)) == 5.0
