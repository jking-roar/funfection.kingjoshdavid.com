# Pulse — parameterization

![Original hand-drawn reference](../drawn/pulse.png)

## [Current renderer](../art.js#L1416)

Use a half-span of 30–37 for the compact pulse and 38–43 otherwise. Baseline drift stays within ±2.3.

**Variant** `irregular spike`, `compact biphasic pulse`, `oscillation on baseline`

## Original design and review notes

The three waveforms are an irregular spike between matched end bars, a compact biphasic pulse between bars, and an oscillation over a straight baseline. The trace runs monotonically along its horizontal axis, with seeded heights, widths and rounded bends. A node can mark an extremum. The straight baseline in the third variant intentionally crosses the waveform. Suffix sites sit near the quiet ends of the trace.

### Validation

Compare the seeded variants at specimen and thumbnail sizes. Check repeatability, component counts, path intersections and clearance where relevant, suffix landmarks, and plate crop clearance.
