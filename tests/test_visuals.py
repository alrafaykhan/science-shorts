from src.config import load_config
from src.visuals import BarsMotif, ClockMotif, Ctx, GaugeMotif, ParticlesMotif, pick_motif

PAL = load_config()["brand"]["colors"]


def ctx(text, visual):
    return Ctx(text=text, visual=visual, palette=PAL, accent=PAL["primary"], font="Inter", seed=1, gauge_max=0.125)


def test_keyword_routing():
    assert isinstance(pick_motif(ctx("After 17–19 hours awake", "clock hand sweeping")), ClockMotif)
    assert isinstance(pick_motif(ctx("0.05% blood alcohol", "gauge needle rising")), GaugeMotif)
    assert isinstance(pick_motif(ctx("hello", "something abstract")), ParticlesMotif)


def test_slower_is_an_increase_not_lower():
    m = BarsMotif(ctx("Some responses up to 50% slower", "bar chart comparing rested vs sleep-deprived"))
    m.build()
    assert m.bars[1].height > m.bars[0].height
    assert "+50%" in m.tag.text


def test_less_is_a_decrease():
    m = BarsMotif(ctx("30% less deep sleep", "bar chart comparing before vs after"))
    m.build()
    assert m.bars[1].height < m.bars[0].height


def test_clock_parses_range():
    m = ClockMotif(ctx("After 17–19 hours awake", "clock"))
    m.build()
    assert (m.lo, m.hi, m.dial) == (17, 19, 24)
