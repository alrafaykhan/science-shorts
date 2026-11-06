import pytest

from src.config import load_config


@pytest.fixture(autouse=True)
def sample_script_length(request):
    """The sample files predate the 85-100 word rule (30-35 s videos) and are 65-80 words.
    Tests that use them run with the old limits; tests marked `real_limits` use config.yaml."""
    if request.node.get_closest_marker("real_limits"):
        yield
        return
    rules = load_config()["content"]
    old = rules["script_min_words"], rules["script_max_words"]
    rules["script_min_words"], rules["script_max_words"] = 65, 100
    try:
        yield
    finally:
        rules["script_min_words"], rules["script_max_words"] = old
