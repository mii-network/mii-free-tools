# MII Free Tools

Browser-based color grading and motion tools from [MII Network](https://miinetwork.tech/).

- **MII Photo Lab** for photo presets, color correction, comparison, and image export.
- **MII Video CC** for video grading, comparison, video export, and preset export for Alight Motion and After Effects.

- **MII Motion Lab** for layered text and media compositions, transform keyframes, timing, and a searchable library of 54 text presets plus 10 zoom and 10 shake presets, each with 10 motion variations.

## Run locally

From the repository root, serve the files over HTTP.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ for Photo Lab http://localhost:8000/video.html for Video CC, or http://localhost:8000/text.html for Motion Lab. Use a current browser. Available video export formats depend on browser codec support.

Media is edited and exported in the browser. The tools run without a backend or API credentials. Third-party notices are retained in `fonts.css` and `vendor/mediabunny-1.66.4.LICENSE.txt`.

## Motion Lab

Select a layer on the canvas or timeline, then apply an effect or edit its properties. Drag the clip or its edges to move and trim it. Use the playhead and the Key button to add editable transform keyframes.

Export the full composition as a silent video (WebM or MP4, depending on browser support) or export a PNG frame. Selected presets can be exported as After Effects JSX, Alight Motion XML (beta), or CSS. Text FX presets support adjustable depth, angle, glow, outline, color split, and tint. The ten kinetic presets animate individual characters or words with timed reveals, defocus, chromatic trails, and bloom. JSX contains editable text, masks, and keyed glow. Alight XML uses editable text, blur, and opacity in place of the AE reveal matte. After Effects JSX creates an editable MII Text layer with linked FX layers, or a transform null for non-text motion. Alight Motion XML exports editable text and effect layers. Update the text on each XML layer when changing the wording. XML compatibility and fonts vary by Alight Motion version.
