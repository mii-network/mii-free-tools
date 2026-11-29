# MII Free Tools

Browser-based color grading and motion tools from [MII Network](https://miinetwork.tech/).

- **MII Photo Lab** for photo presets, color correction, comparison, and image export.
- **MII Video CC** for video grading, comparison, video export, and preset export for Alight Motion and After Effects.

- **MII Motion Lab** for layered text and media compositions, transform keyframes, timing, and a searchable library of 60 text presets plus 26 zoom and 26 shake presets, each with 10 motion variations.

## Run locally

From the repository root, serve the files over HTTP.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ for Photo Lab http://localhost:8000/video.html for Video CC, or http://localhost:8000/text.html for Motion Lab. Use a current browser. Available video export formats depend on browser codec support.

Media is edited and exported in the browser. The tools run without a backend or API credentials. Third-party notices are retained in `fonts.css` and `vendor/mediabunny-1.66.4.LICENSE.txt`.

## Motion Lab

Select a layer on the canvas or timeline, then apply an effect or edit its properties. Drag the clip or its edges to move and trim it. Use the playhead and the Key button to add editable transform keyframes.

Export the full composition as a silent video (WebM or MP4, depending on browser support) or export a PNG frame. Selected presets can be exported as After Effects JSX, Alight Motion XML (beta), or CSS. The Text tab applies animated reveals, tracking, blur, and stagger. Style controls depth, outline, and color split. Glow has its own presets, color, and intensity. A motion preset leaves the text styling in place.

After Effects JSX creates editable text layers and masks, or a transform null for media movement. The Alight Motion XML beta creates editable text and transform tracks and uses an opacity approximation for reveals. Update the text on each XML layer when changing the wording. XML compatibility and fonts vary by Alight Motion version.
