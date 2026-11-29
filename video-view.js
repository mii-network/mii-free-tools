export default `
    <header class="hero">
      <div class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3Z"/></svg></div>
      <div><h1>MII VIDEO CC</h1><p>VIDEO COLOR GRADING</p></div>
    </header>
    <input id="video-file" type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" hidden>
    <div class="workspace">
      <section class="viewer" aria-label="Video preview">
        <div class="viewer-bar"><span id="clip-name">PREVIEW</span><button type="button" id="change-video" hidden>NEW VIDEO</button></div>
        <div class="stage">
          <button type="button" class="open" id="choose-video">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 8v8m-4-4h8"/></svg>
            <strong>OPEN VIDEO</strong><span>MP4 · MOV · WEBM</span>
          </button>
          <video id="source-video" class="media-source" playsinline preload="auto" aria-hidden="true"></video>
          <div class="photo-frame video-frame" id="video-frame" hidden>
            <canvas id="video-preview" aria-label="Graded video"></canvas>
            <div class="comparison">
              <span class="compare-label before-label" aria-hidden="true">BEFORE</span>
              <span class="compare-label after-label" aria-hidden="true">AFTER</span>
              <span class="split-line" aria-hidden="true"><span>‹ ›</span></span>
              <input id="video-compare" class="compare-range" type="range" min="0" max="100" value="50" aria-label="Before and after comparison">
            </div>
          </div>
        </div>
        <div class="viewer-foot playback" id="playback" hidden>
          <button type="button" id="play">PLAY</button>
          <input type="range" id="seek" min="0" value="0" step="0.01" aria-label="Video position">
          <span id="timestamp">0:00</span>
        </div>
        <p id="clip-info" class="clip-info"></p>
        <button type="button" id="download-jump" class="viewer-download" hidden>DOWNLOAD OPTIONS ↓</button>
      </section>
      <section class="editor" aria-label="Color and export controls">
        <div class="video-tabs" role="group" aria-label="Editing tools">
          <button type="button" data-video-panel="look" aria-pressed="true">LOOKS</button>
          <button type="button" data-video-panel="grade" aria-pressed="false">COLOR CC</button>
          <button type="button" data-video-panel="export" aria-pressed="false">DOWNLOAD</button>
        </div>
        <div class="panels">
          <section id="look-panel">
            <div class="looks-heading"><h2>LOOKS</h2><button type="button" id="original-look">RESET CC</button></div>
            <div id="look-families" class="look-families" role="group" aria-label="Preset collections"></div>
            <div id="video-looks" class="look-options" role="group" aria-label="Color presets"></div>
            <label class="strength" for="look-strength">CC INTENSITY <output id="look-strength-value">100%</output></label>
            <input type="range" id="look-strength" min="0" max="100" value="100">
          </section>
          <section id="grade-panel" hidden>
            <h2>COLOR CC</h2>
            <fieldset id="video-layers" class="layer-controls">
              <legend>LAYER INTENSITY</legend>
            </fieldset>
            <div class="grading-controls">
              <fieldset id="video-tone"><legend>PRIMARY TONE</legend></fieldset>
              <fieldset id="video-balance"><legend>WHITE BALANCE</legend></fieldset>
              <fieldset id="video-curve"><legend>FILM CURVE</legend></fieldset>
              <fieldset id="video-zones"><legend>LUMA ZONES</legend></fieldset>
              <fieldset id="video-hsl">
                <legend>SELECTIVE HSL</legend>
                <div id="video-channels" class="channel-options" role="group" aria-label="Color channel"></div>
                <div id="video-hsl-sliders"></div>
              </fieldset>
              <fieldset id="video-qualifier"><legend>COLOR QUALIFIER</legend></fieldset>
              <fieldset id="video-lumasat"><legend>LUMA VS SAT</legend></fieldset>
              <fieldset id="video-midtone"><legend>MIDTONE COLOR</legend></fieldset>
              <fieldset id="video-split"><legend>SPLIT TONE</legend></fieldset>
              <fieldset id="video-print"><legend>FILM PRINT</legend></fieldset>
              <fieldset id="video-detail"><legend>EDGE DETAIL</legend></fieldset>
              <fieldset id="video-glow"><legend>BLOOM &amp; HALATION</legend></fieldset>
              <fieldset id="video-grain"><legend>FILM GRAIN</legend></fieldset>
              <fieldset id="video-lens"><legend>VIGNETTE</legend></fieldset>
            </div>
          </section>
          <section id="export-panel" hidden>
            <h2>DOWNLOAD</h2>
            <div class="export-choices">
              <article class="export-card">
                <h3>VIDEO MP4</h3>
                <fieldset id="mp4-settings" disabled>
                  <legend>RESOLUTION LIMIT</legend>
                  <div class="video-tabs quality-options" id="resolution" role="group" aria-label="Resolution limit">
                    <button type="button" value="720" aria-pressed="true">720p</button>
                    <button type="button" value="1080" aria-pressed="false">1080p</button>
                    <button type="button" value="2160" aria-pressed="false">4K UHD</button>
                  </div>
                  <p id="mp4-bitrate" class="mp4-bitrate"></p>
                  <label class="sound" for="keep-audio"><input id="keep-audio" type="checkbox" checked> KEEP ORIGINAL AUDIO</label>
                  <button type="button" id="export-mp4" class="download">DOWNLOAD VIDEO ↓</button>
                </fieldset>
                <p id="mp4-info">MP4 with color grading and finishing</p>
                <div class="encode-progress" id="encode-progress" hidden>
                  <progress id="progress" max="100" value="0" aria-label="Video export progress"></progress>
                  <button type="button" id="cancel-export">CANCEL</button>
                </div>
              </article>
              <article class="export-card">
                <h3>AFTER EFFECTS</h3>
                <p>Ten color LUTs for separate adjustment layers, plus a combined option. Load with Apply Color LUT.</p>
                <button type="button" id="export-aftereffects" class="download">DOWNLOAD LAYERED LUTS ↓</button>
                <button type="button" id="export-lut" class="export-secondary">DOWNLOAD COMBINED LUT ↓</button>
              </article>
              <article class="export-card">
                <h3>ALIGHT MOTION</h3>
                <p>Import the XML and place your clip below 14 editable effect layers. Native effects approximate the MII look.</p>
                <button type="button" id="export-alight" class="download">DOWNLOAD ALIGHT MOTION PRESET ↓</button>
              </article>
            </div>
          </section>
        </div>
        <p id="video-status" role="status" aria-live="polite"></p>
      </section>
    </div>
`;
