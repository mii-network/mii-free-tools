'use strict';

function workspaceLayout(viewportWidth, viewportHeight, screenWidth, screenHeight, touch) {
  const phone = touch && screenWidth > 0 && screenHeight > 0 && Math.min(screenWidth, screenHeight) < 660;
  // A desktop-site request can give a phone a wide virtual viewport.
  const zoom = phone && viewportWidth > screenWidth * 1.24 ? viewportWidth / screenWidth : 1;
  const width = viewportWidth / zoom;
  const height = viewportHeight / zoom;
  const compact = width < (phone && width > height ? 675 : 800);
  const short = height < 520;
  const previewHeight = Math.round(Math.min(compact ? 480 : 730, height * (compact ? .43 : short ? .61 : .70)));
  return { zoom, compact, short, narrow: width <= 370, previewHeight };
}

const touchScreen = window.matchMedia('(any-pointer: coarse)');
function fitWorkspace() {
  const root = document.documentElement;
  const { zoom, compact, short, narrow, previewHeight } = workspaceLayout(
    window.innerWidth, window.innerHeight, screen.width, screen.height,
    touchScreen.matches || navigator.maxTouchPoints > 0,
  );
  root.classList.toggle('compact-layout', compact);
  root.classList.toggle('short-layout', short);
  root.classList.toggle('narrow-layout', narrow);
  root.style.setProperty('--interface-zoom', String(zoom));
  root.style.setProperty('--preview-height', previewHeight + 'px');
}
window.addEventListener('resize', fitWorkspace);
touchScreen.addEventListener?.('change', fitWorkspace);
fitWorkspace();
