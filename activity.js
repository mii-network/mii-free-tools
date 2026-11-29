'use strict';

const privacyDialog = document.getElementById('lab-privacy');
const privacyButton = document.getElementById('lab-privacy-open');
const labSession = new Set();

function sessionHas(name) {
  if (labSession.has(name)) return true;
  try { return sessionStorage.getItem('mii-photo-lab:' + name) === '1'; }
  catch { return false; }
}

function setSessionFlag(name, enabled) {
  if (enabled) labSession.add(name);
  else labSession.delete(name);
  try {
    const key = 'mii-photo-lab:' + name;
    if (enabled) sessionStorage.setItem(key, '1');
    else sessionStorage.removeItem(key);
  } catch {}
}

function showPrivacy() {
  if (!privacyDialog.open && typeof privacyDialog.showModal === 'function') privacyDialog.showModal();
}

if (typeof privacyDialog.showModal === 'function') {
  privacyButton.addEventListener('click', showPrivacy);
  document.getElementById('lab-privacy-close').addEventListener('click', () => privacyDialog.close());
  privacyDialog.addEventListener('close', () => setSessionFlag('privacy', true));
  if (!sessionHas('privacy')) showPrivacy();
} else {
  privacyButton.hidden = true;
}
