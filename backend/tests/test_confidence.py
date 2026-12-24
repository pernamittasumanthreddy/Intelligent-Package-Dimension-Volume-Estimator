from computer_vision.dimension_estimation.confidence import compute_confidence_breakdown


def test_confidence_breakdown():
    high = compute_confidence_breakdown(0.9, 0.9, 0.9, 'multi_view_measured')
    low = compute_confidence_breakdown(0.4, 0.4, 0.4, 'standard_ratio_estimate')
    assert high['tier'] == 'High' and high['overall'] > low['overall']
    assert low['tier'] == 'Low'
