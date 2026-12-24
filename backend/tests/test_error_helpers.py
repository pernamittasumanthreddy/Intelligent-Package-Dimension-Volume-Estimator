from api.error_helpers import build_error_payload


def test_build_error_payload():
    simple = build_error_payload("Invalid image", code="INVALID_IMAGE")
    assert simple == {"error": {"code": "invalid_image", "message": "Invalid image"}}
    detailed = build_error_payload("Missing field", details={"width": "required"})
    assert detailed["error"]["details"] == {"width": "required"}
