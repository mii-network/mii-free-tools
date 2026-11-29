# MII Free Tools

Browser-based color grading tools from [MII Network](https://miinetwork.tech/).

- **MII Photo Lab** for photo presets, color correction, comparison, and image export.
- **MII Video CC** for video grading, comparison, video export, and preset export for Alight Motion and After Effects.

## Run locally

From the repository root, serve the files over HTTP.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ for Photo Lab or http://localhost:8000/video.html for Video CC. Use a current browser. Available video export formats depend on browser codec support.

Media is edited and exported in the browser. The tools run without a backend or API credentials. Third-party notices are retained in `fonts.css` and `vendor/mediabunny-1.66.4.LICENSE.txt`.
