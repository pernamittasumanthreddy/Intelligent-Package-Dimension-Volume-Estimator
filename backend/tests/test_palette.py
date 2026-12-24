from computer_vision.visualization.palette import (
    INDUSTRIAL_ORANGE_BGR,
    MUTED_GREY_BGR,
    SUCCESS_GREEN_BGR,
    get_status_color_bgr,
)


def test_status_color_palette():
    assert get_status_color_bgr('completed') == SUCCESS_GREEN_BGR
    assert get_status_color_bgr('needs_calibration') == INDUSTRIAL_ORANGE_BGR
    assert get_status_color_bgr('unknown') == MUTED_GREY_BGR
