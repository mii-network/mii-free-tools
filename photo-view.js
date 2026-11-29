export default `
    <header class="hero">
      <div class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.31 8l5.13 8.89M9.69 8h10.26m-12.26 4 5.13-8.89m-3.13 12.89L4.56 7.11M14.31 16H4.05m12.26-4-5.13 8.89"/></svg></div>
      <div>
        <h1>MII PHOTO LAB</h1>
        <p>PHOTO EDITOR & COLOR GRADING</p>
      </div>
    </header>

    <input id="file" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden>
    <div class="workspace">
      <section class="viewer" aria-label="Photo preview">
        <div class="viewer-bar">
          <span id="photo-name">PREVIEW</span>
          <div class="preview-actions" hidden>
            <button type="button" id="change">NEW PHOTO</button>
          </div>
        </div>
        <div class="stage" id="stage">
          <button type="button" id="open" class="open">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m3 17 5-3 4 3 4-5 5 5"/></svg>
            <strong>OPEN PHOTO</strong>
            <span>JPG · PNG · WEBP</span>
          </button>
          <div id="photo-frame" class="photo-frame" hidden>
            <canvas id="preview" aria-label="Edited photo"></canvas>
            <canvas id="original" aria-hidden="true"></canvas>
            <div class="comparison" id="comparison">
              <span class="compare-label before-label" aria-hidden="true">BEFORE</span>
              <span class="compare-label after-label" aria-hidden="true">AFTER</span>
              <span class="split-line" aria-hidden="true"><span>‹ ›</span></span>
              <input id="compare-range" class="compare-range" type="range" min="0" max="100" value="50" aria-label="Before and after comparison. Move the divider across the photo">
            </div>
          </div>
        </div>
        <div class="viewer-foot">
          <span id="dimensions">DROP A PHOTO TO START</span>
          <button type="button" id="reset" hidden>RESET EDITS</button>
        </div>
        <p id="photo-status" role="status" aria-live="polite"></p>
      </section>

      <section class="editor" aria-label="Editing tools">
        <div class="tools" role="group" aria-label="Editing tools">
          <button type="button" data-panel="filters" aria-pressed="true"><span aria-hidden="true">◈</span>FILTERS</button>
          <button type="button" data-panel="adjust" aria-pressed="false"><span aria-hidden="true">☼</span>ADJUST</button>
          <button type="button" data-panel="color" aria-pressed="false"><span aria-hidden="true">◉</span>COLOR CC</button>
          <button type="button" data-panel="effects" aria-pressed="false"><span aria-hidden="true">✧</span>EFFECTS</button>
          <button type="button" data-panel="crop" aria-pressed="false"><span aria-hidden="true">⌗</span>CROP</button>
          <button type="button" data-panel="retouch" aria-pressed="false"><span aria-hidden="true">◌</span>RETOUCH</button>
          <button type="button" data-panel="export" aria-pressed="false"><span aria-hidden="true">↓</span>EXPORT</button>
        </div>
        <div class="panels">
          <section id="filters">
            <h2>FILTERS</h2>
            <p>84 COLOR PRESETS</p>
            <fieldset disabled>
              <legend>COLLECTIONS</legend>
              <div id="family" class="families" role="group" aria-label="Filter collections"></div>
              <div class="presets" id="presets"></div>
              <label for="intensity">INTENSITY <output id="intensity-value">100%</output></label>
              <input id="intensity" type="range" min="0" max="100" value="100">
            </fieldset>
          </section>
          <section id="adjust" hidden>
            <h2>ADJUST</h2>
            <fieldset id="adjust-sliders" disabled></fieldset>
          </section>
          <section id="color" hidden>
            <h2>COLOR CC</h2>
            <fieldset disabled>
              <div class="group-options" id="grade-controls" role="group" aria-label="Color correction mode">
                <button type="button" data-grade="tone" aria-pressed="true">TONAL</button>
                <button type="button" data-grade="hsl" aria-pressed="false">HSL</button>
                <button type="button" data-grade="split" aria-pressed="false">SPLIT TONE</button>
              </div>
              <div id="tone-grade">
                <canvas id="tone-curve" width="320" height="100" aria-label="Tonal response preview"></canvas>
                <div id="tone-sliders"></div>
              </div>
              <div id="hsl-grade" hidden>
                <div class="channel-options" id="channels" role="group" aria-label="Color channel"></div>
                <div id="hsl-sliders"></div>
              </div>
              <div id="split-grade" hidden></div>
            </fieldset>
          </section>
          <section id="effects" hidden>
            <h2>EFFECTS</h2>
            <fieldset id="effect-sliders" disabled></fieldset>
          </section>
          <section id="crop" hidden>
            <h2>CROP</h2>
            <fieldset disabled>
              <legend>ASPECT RATIO</legend>
              <div class="ratio-options" id="ratio" role="group" aria-label="Aspect ratio">
                <button type="button" value="0" aria-pressed="true">ORIGINAL</button>
                <button type="button" value="1" aria-pressed="false">1:1</button>
                <button type="button" value="0.8" aria-pressed="false">4:5</button>
                <button type="button" value="1.5" aria-pressed="false">3:2</button>
                <button type="button" value="1.7777777778" aria-pressed="false">16:9</button>
                <button type="button" value="0.5625" aria-pressed="false">9:16</button>
              </div>
              <div class="crop-actions">
                <button type="button" id="rotate">ROTATE 90°</button>
                <button type="button" id="flip" aria-pressed="false">FLIP</button>
              </div>
              <div id="crop-offsets"></div>
            </fieldset>
          </section>
          <section id="retouch" hidden>
            <h2>RETOUCH</h2>
            <p>Brush over a spot in the preview to soften it.</p>
            <fieldset disabled>
              <div id="brush-sliders"></div>
              <button id="undo" type="button" disabled>UNDO STROKE</button>
            </fieldset>
          </section>
          <section id="export" hidden>
            <h2>EXPORT</h2>
            <fieldset disabled>
              <legend>FILE FORMAT</legend>
              <div class="group-options" id="format" role="group" aria-label="File format">
                <button type="button" value="image/jpeg" aria-pressed="true">JPG</button>
                <button type="button" value="image/png" aria-pressed="false">PNG</button>
                <button type="button" value="image/webp" aria-pressed="false">WEBP</button>
              </div>
              <div id="quality-slider"></div>
              <button type="button" class="download" id="download">DOWNLOAD PHOTO ↓</button>
            </fieldset>
          </section>
        </div>
      </section>
    </div>
    <p id="status" role="status" aria-live="polite"></p>
`;
