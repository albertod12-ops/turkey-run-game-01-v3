# Gobble Dash — Farmyard Chase

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/albertod12-ops/turkey-run-game-01-v3/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/albertod12-ops/turkey-run-game-01-v3/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escape game for the make.fun bounty **turkey-run-game-01**.
Thanksgiving is coming and the farmer is sharpening his knife — run 1500 m
from the farmyard, through the orchard, to the kitchen, and slip out the
back door.

## How to play

The turkey runs right. The farmer chases from the left — every stumble
brings him closer, every sprint and every corn cob pushes him back. If he
touches the turkey, dinner is served.

| Key | Action |
| --- | --- |
| A / D or ← / → | Move left / right |
| SPACE | Jump — over ovens, hay bales, fences, crates |
| S / ↓ | Duck — under the laundry lines |
| H | Hide — behind a haystack (the farmer stops and searches) |
| SHIFT | Sprint — fast, drains stamina |
| M | Mute |

Dodge the falling carving knives: a red ring and "!" mark the landing spot
first — get out of the way or jump the stuck blade. Mud slows you down.
Corn is +10, a golden feather is +100.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are staged deterministically:
`?shot=chase|title|hide|end&seed=7`.
