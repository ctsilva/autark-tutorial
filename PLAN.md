# Plan

## urbane.html: make it easier to use

`urbane.html` was restructured to follow `brazil-election/web-autark` (map on the left, controls and plots in a sidebar). This was a partial step: the layout was **not verified in a browser** (Chrome extension was unavailable), and the usage is still not intuitive. Come back to:

- Open the page in Chrome (WebGPU) and fix any layout problems: plot widths in the 540px sidebar, parallel-coordinates height, table scrolling, narrow-screen stacking.
- Make drill-down discoverable: the flow "select neighborhoods, then press Drill down" is easy to miss. Consider a details card (as in brazil-election) showing the selection, with the drill-down action next to it, plus "Clear selection" and "Zoom to selection".
- Rework the weights panel: vertical sliders with rotated labels are hard to read; consider horizontal sliders with labels, and show why the sum is capped at 1.
- Decide whether the pipeline log should be collapsed by default (it is now) or shown, since it is the tutorial value of the page.
- Add a reset-view button for the map and an Escape-to-clear shortcut.
- Reflect any layout change in the `urbane.html` description in `README.md` and `index.html`.
