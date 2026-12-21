#!/usr/bin/env python3
"""Photo check for the STUDIO ROVIK website. Run before any photo goes live:

    python3 tools/check_images.py <folder or files...>

For each photo it reports pixel width and sharpness, and flags anything below standard.

Standard (website):
  Width:      at least 3000 px to PASS. 2200-2999 px is ALLOWED, but it is flagged, because
              full-width photos on large high-resolution screens will look soft.
              Under 2200 px FAILS.
  Sharpness:  the sharpest 5% of the photo (variance of the Laplacian over 128 px tiles,
              measured on the full-size file) must score at least 1000. Lower scores mean
              the subject itself is out of focus or blurred, whatever the resolution, so the
              photo FAILS.
These are working thresholds set from the Northwood photos (Dec 2026), not an industry rule.

LIMIT: the sharpness score finds the sharpest part of the photo, which may not be the subject.
(The Northwood gate photo passed because the lorry was sharp while the two people in front were soft.)
So a PASS here is not enough on its own. Before a photo goes live, also:
  1. View the crop the website actually shows (each slot crops differently) at 100% size.
  2. Check the subject itself, especially people and faces, is sharp. If not, the photo fails.
"""
import sys, glob, os
import cv2, numpy as np

MIN_W, GOOD_W, MIN_FOCUS = 2200, 3000, 1000

def check(path):
    im = cv2.imread(path)
    if im is None:
        return path, None, None, "FAIL", "cannot read file"
    h, w = im.shape[:2]
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    lap = cv2.Laplacian(g, cv2.CV_64F)
    t = 128
    tiles = [lap[y:y+t, x:x+t].var() for y in range(0, h - t, t) for x in range(0, w - t, t)]
    focus = float(np.percentile(tiles, 95)) if tiles else 0.0
    notes, verdict = [], "PASS"
    if focus < MIN_FOCUS:
        verdict = "FAIL"; notes.append(f"soft: subject not sharp (focus {focus:.0f} < {MIN_FOCUS})")
    if w < MIN_W:
        verdict = "FAIL"; notes.append(f"too small ({w}px < {MIN_W}px)")
    elif w < GOOD_W:
        if verdict == "PASS": verdict = "FLAG"
        notes.append(f"below {GOOD_W}px: may look soft full-width on large high-resolution screens; supply the camera original")
    return path, w, focus, verdict, "; ".join(notes)

def main(args):
    files = []
    for a in args:
        files += sorted(glob.glob(os.path.join(a, "*.jp*g")) + glob.glob(os.path.join(a, "*.png"))) if os.path.isdir(a) else [a]
    worst = 0
    for p, w, f, v, n in map(check, files):
        print(f"{v:4}  {os.path.basename(p)[:40]:40}  {w or '-':>5}px  focus {f or 0:7.0f}  {n}")
        worst = max(worst, {"PASS": 0, "FLAG": 1, "FAIL": 2}[v])
    sys.exit(2 if worst == 2 else 0)

if __name__ == "__main__":
    main(sys.argv[1:] or ["."])
