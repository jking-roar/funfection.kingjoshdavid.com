# Pulse — parameterization proposal

![Original hand-drawn reference](../drawn/pulse.png)

Status: proposed; ranges subject to visual tuning.

An open waveform with a dominant spike or alternating peak/trough cluster and quiet baseline. Three variants: irregular high-amplitude waveform between end bars with optional peak node; compact biphasic pulse between bars; oscillating waveform superimposed on straight baseline with optional trough node. Choose variant equally initially. Generate monotone-x landmarks with 2–6 extrema, dominant amplitude 25–55% span, smaller extrema 15–65% dominant amplitude; vary widths, sharpness and offset. End bars optional as matched pair, height 30–75% waveform height. Baseline crosses waveform intentionally only in third variant; no other crossings. Node optional at one major extremum. Palette-derived strokes, contrasting node; suffix anchors near quiet segments or extrema, avoiding end bars and crossing points.

## Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
