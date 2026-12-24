from accounts.password_rules import score_password_strength


def test_password_strength_scoring():
    weak = score_password_strength("abc")
    assert weak["label"] == "weak" and weak["score"] == 1
    medium = score_password_strength("PackVis1")
    assert medium["label"] == "medium" and medium["score"] == 4
    strong = score_password_strength("PackVis1!")
    assert strong["label"] == "strong" and strong["score"] == 5
