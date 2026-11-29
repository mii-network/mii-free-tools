export default `
<section class="composition" aria-label="Motion editor">
  <header class="composition-top">
    <div class="composition-title"><span class="composition-title-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V5h16v2M12 5v14M8 19h8"/></svg></span><h1>MII Motion Lab</h1></div>
    <div class="composition-tools">
      <button type="button" id="motion-add-text" title="Add text layer"><span aria-hidden="true">＋</span> Text</button>
      <button type="button" id="motion-use-media" title="Add image or video layers"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 12h8m-4-4v8"/></svg><span>Media</span></button>
      <input id="motion-media-file" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" multiple hidden>
      <button type="button" id="motion-undo" title="Undo" aria-label="Undo">↶</button>
      <button type="button" id="motion-redo" title="Redo" aria-label="Redo">↷</button>
      <details class="composition-export" id="motion-export-menu">
        <summary>Export <span aria-hidden="true">↓</span></summary>
        <div>
          <button type="button" id="motion-export-video">Composition video <small>Silent</small></button>
          <button type="button" id="motion-export-png">Current frame <small>PNG</small></button>
          <button type="button" id="motion-export-ae">Selected preset <small>AE JSX</small></button>
          <button type="button" id="motion-export-am">Selected preset <small>AM XML · BETA</small></button>
          <button type="button" id="motion-copy">Copy preset CSS</button>
        </div>
      </details>
    </div>
  </header>
  <div class="composition-progress" id="motion-render-progress" hidden>
    <span id="motion-render-label"></span>
    <progress id="motion-render-meter" max="1" value="0" aria-label="Video export progress"></progress>
    <button id="motion-render-cancel" type="button">Cancel</button>
  </div>
  <p class="composition-status" id="motion-status" role="status"></p>
  <textarea id="motion-copy-buffer" aria-label="Generated motion CSS" rows="4" readonly hidden></textarea>
  <div class="composition-grid" id="motion-grid" data-panel="effects">
    <aside class="composition-panel effects-panel" id="motion-effects" aria-labelledby="motion-effects-title">
      <header><h2 id="motion-effects-title">Effects &amp; Presets</h2><span id="motion-count"></span></header>
      <div class="effects-categories" role="group" aria-label="Preset category">
        <button type="button" data-motion-kind="text" aria-pressed="true">Text</button>
        <button type="button" data-motion-kind="zoom" aria-pressed="false">Zoom</button>
        <button type="button" data-motion-kind="shake" aria-pressed="false">Shake</button>
        <button type="button" data-motion-kind="style" aria-pressed="false">Style</button>
        <button type="button" data-motion-kind="glow" aria-pressed="false">Glow</button>
      </div>
      <label class="effects-search"><input type="search" id="motion-search" placeholder="Find an effect" aria-label="Find an effect" autocomplete="off"></label>
      <div class="effects-list" id="motion-presets" role="group" aria-label="Motion presets"></div>
      <div class="effects-variation" id="motion-variation">
        <label>Variation <select hidden data-picker-label="Variation" id="motion-treatment"></select></label>
        <label><span class="effects-intensity-label">Intensity <output id="motion-strength-value" for="motion-strength"></output></span>
          <input id="motion-strength" type="range" min="15" max="150" value="100">
        </label>
        <button type="button" id="motion-clear-effect" aria-label="Clear motion preset">Clear</button>
      </div>
    </aside>
    <section class="composition-panel composition-viewer" aria-label="Composition preview">
      <header>
        <h2>Composition</h2>
        <div class="viewer-actions">
          <button type="button" id="motion-edit-canvas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 6 5 5M4 20l5-1 11-11-4-4L5 15l-1 5Z"/></svg><span>Edit text</span></button>
          <select hidden data-picker-label="Aspect ratio" id="motion-ratio" aria-label="Composition aspect ratio">
            <option value="16:9">16:9</option><option value="9:16">9:16</option><option value="1:1">1:1</option>
          </select>
        </div>
      </header>
      <div class="composition-viewport" id="motion-viewport">
        <div class="composition-stage" id="motion-stage" data-ratio="16:9" aria-label="Drag a layer to position it">
          <div class="composition-canvas" id="motion-canvas"></div>
          <div class="composition-bounds" id="motion-bounds" hidden></div>
          <textarea class="composition-inline-text" id="motion-inline-text" aria-label="Edit text on canvas" maxlength="180" rows="3" hidden></textarea>
        </div>
      </div>
      <div class="composition-transport">
        <button type="button" id="motion-play" aria-label="Play" title="Play or pause">▶</button>
        <input id="motion-seek" type="range" min="0" max="90" step="1" value="42" aria-label="Playhead position">
        <output id="motion-time" for="motion-seek"></output>
      </div>
    </section>
    <section class="composition-panel composition-inspector" id="motion-inspector" aria-labelledby="motion-inspector-title">
      <header><h2 id="motion-inspector-title">Properties</h2><span id="motion-inspector-name"></span></header>
      <div class="inspector-groups" id="motion-inspector-groups">
        <fieldset id="motion-type-controls">
          <legend>Text</legend>
          <label class="inspector-full">Content <textarea id="motion-word" rows="2" maxlength="180" spellcheck="false"></textarea></label>
          <label>Typeface <select hidden data-picker-label="Typeface" id="motion-font"></select></label>
          <label>Color <input hidden data-paint-label="Text color" id="motion-color" type="text" value="#fff4f1"></label>
          <label class="inspector-full">Size <input id="motion-size" type="number" min="4" max="45" step="1" inputmode="numeric"></label>
        </fieldset>
        <fieldset id="motion-finish-controls" hidden>
          <legend>Text effects</legend>
          <label class="inspector-full">Effect color <input hidden type="text" id="motion-tint" data-paint-label="Effect color" value="#ff1757"></label>
          <label class="inspector-full"><span class="effects-intensity-label">3D depth <output id="motion-depth-value" for="motion-depth"></output></span>
            <input id="motion-depth" type="range" min="0" max="32" value="0"></label>
          <label class="inspector-full"><span class="effects-intensity-label">Depth angle <output id="motion-angle-value" for="motion-angle"></output></span>
            <input id="motion-angle" type="range" min="0" max="359" value="0"></label>
          <label class="inspector-full"><span class="effects-intensity-label">Outline <output id="motion-outline-value" for="motion-outline"></output></span>
            <input id="motion-outline" type="range" min="0" max="18" value="0"></label>
          <label class="inspector-full"><span class="effects-intensity-label">Color split <output id="motion-echo-value" for="motion-echo"></output></span>
            <input id="motion-echo" type="range" min="0" max="55" value="0"></label>
        </fieldset>
        <fieldset id="motion-glow-controls" hidden>
          <legend>Glow</legend>
          <label class="inspector-full">Glow color <input hidden type="text" id="motion-glowTint" data-paint-label="Glow color" value="#ff1757"></label>
          <label class="inspector-full"><span class="effects-intensity-label">Glow <output id="motion-glow-value" for="motion-glow"></output></span>
            <input id="motion-glow" type="range" min="0" max="80" value="0"></label>
        </fieldset>
        <fieldset id="motion-transform-controls">
          <legend>Transform</legend>
          <label>X % <input id="motion-x" type="number" min="-200" max="200" step=".1" inputmode="decimal"></label>
          <label>Y % <input id="motion-y" type="number" min="-200" max="200" step=".1" inputmode="decimal"></label>
          <label>Scale % <input id="motion-scale" type="number" min="1" max="500" step=".1" inputmode="decimal"></label>
          <label>Rotation ° <input id="motion-rotation" type="number" min="-720" max="720" step=".1" inputmode="decimal"></label>
          <label>Opacity % <input id="motion-opacity" type="number" min="0" max="100" step="1" inputmode="decimal"></label>
          <label>Interpolation <select hidden data-picker-label="Interpolation" id="motion-easing"><option value="smooth">Smooth</option><option value="linear">Linear</option></select></label>
          <label class="inspector-check inspector-full"><input id="motion-blur" type="checkbox"> Motion blur</label>
        </fieldset>
        <fieldset id="motion-trim-controls">
          <legend>Layer timing</legend>
          <label>In (s) <input id="motion-in" type="number" min="0" max="60" step=".01" inputmode="decimal"></label>
          <label>Out (s) <input id="motion-out" type="number" min="0" max="60" step=".01" inputmode="decimal"></label>
        </fieldset>
        <fieldset>
          <legend>Composition</legend>
          <label>Length (s) <input id="motion-duration" type="number" min="1" max="60" value="3" step=".5" inputmode="decimal"></label>
          <label>Frame rate <select hidden data-picker-label="Frame rate" id="motion-fps"><option value="24">24 fps</option><option value="30" selected>30 fps</option><option value="60">60 fps</option></select></label>
        </fieldset>
      </div>
    </section>
    <section class="composition-panel composition-timeline" aria-labelledby="motion-timeline-title">
      <header>
        <h2 id="motion-timeline-title">Timeline</h2>
        <div class="timeline-actions">
          <button type="button" id="motion-key" title="Add or remove transform keyframe at playhead" aria-label="Add transform keyframe">◇ Key</button>
          <button type="button" id="motion-forward" title="Move layer forward" aria-label="Move layer forward">↑</button>
          <button type="button" id="motion-backward" title="Move layer backward" aria-label="Move layer backward">↓</button>
          <button type="button" id="motion-duplicate" title="Duplicate layer" aria-label="Duplicate layer">⧉</button>
          <button type="button" id="motion-delete" title="Delete layer" aria-label="Delete layer">×</button>
        </div>
      </header>
      <div class="timeline-scroll">
        <div class="timeline-ruler-row">
          <span>Layers</span>
          <div id="motion-ruler" class="timeline-ruler" aria-hidden="true"></div>
        </div>
        <div class="timeline-tracks" id="motion-tracks" role="group" aria-label="Layer timeline"></div>
      </div>
    </section>
    <div class="composition-dock" role="group" aria-label="Editor panels">
      <button type="button" data-motion-panel="effects" aria-controls="motion-effects" aria-pressed="true">Effects</button>
      <button type="button" data-motion-panel="properties" aria-controls="motion-inspector" aria-pressed="false">Properties</button>
    </div>
  </div>
</section>
<dialog class="mii-picker" id="motion-picker" aria-labelledby="motion-picker-title">
  <div class="mii-picker-panel">
    <header><h2 id="motion-picker-title">Choose</h2><button type="button" class="mii-picker-close" aria-label="Close choices">×</button></header>
    <div class="mii-picker-list"></div>
    <form class="mii-picker-hex" hidden>
      <label>Custom HEX <input type="text" placeholder="#FF1757" maxlength="7" autocomplete="off" spellcheck="false"></label>
      <button type="submit">Apply</button>
    </form>
    <p class="mii-picker-message" role="status"></p>
  </div>
</dialog>
`;
