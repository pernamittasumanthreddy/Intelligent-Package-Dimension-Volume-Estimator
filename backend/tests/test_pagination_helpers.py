from api.pagination_helpers import clamp_pagination


def test_clamp_pagination():
    assert clamp_pagination("3", "50") == (3, 50)
    assert clamp_pagination("-2", "500") == (1, 100)
    assert clamp_pagination("bad", None) == (1, 20)
    assert clamp_pagination(None, "0") == (1, 1)
