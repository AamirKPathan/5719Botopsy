# Botopsy - 2026

Botopsy is a Three.js robot troubleshooting simulator for FRC Team 5719, the Pink Titans. Players investigate a 2026 KitBot, read component diagnostics, and identify the root cause or causes behind a randomized fault scenario.

## Play online

Play the hosted game on [GitHub Pages](https://aamirkpathan.github.io/5719Botopsy/).

## Run locally

The app uses JavaScript modules, so serve the project over HTTP rather than opening `index.html` directly.

From the project directory, run:

```powershell
py -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser. If `py` is not available, use `python -m http.server 8000`.

The Three.js modules are loaded from jsDelivr, so an internet connection is required. The robot model is loaded from `models/kitbot2026.glb`.

## Play

1. Select **START** to generate a diagnostic case.
2. Read the case description, then select **BEGIN** to start the timer.
3. Click robot components to inspect their diagnostic readings. Each reading can be selected to track what you have checked.
4. Select **DIAGNOSE**, choose the suspected root fault(s), and submit your diagnosis. You can revise an incorrect answer and keep investigating.
5. Correctly identify every root fault to finish the case. **STOP** opens a confirmation; confirming ends the case and reveals the root fault(s).
6. Select **PLAY AGAIN** to reset and start another case.

## Project files

- `index.html` - page shell and Three.js import map.
- `main.js` - Three.js scene, KitBot model loading, component hitboxes, fault simulation, diagnostics, and game flow.
- `style.css` - Team 5719 interface styling.
- `models/kitbot2026.glb` - robot model used in the simulator.

## Development checks

Check JavaScript syntax with:

```powershell
node --check .\main.js
```

There is no package installation or build step; serve the project locally to test gameplay and rendering.
