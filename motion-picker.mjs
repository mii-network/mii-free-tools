import { colorSwatches,hexColor } from './motion-looks.mjs?v=1';

export function installPickers(root) {
  const dialog = root.querySelector('#motion-picker');
  const list = dialog.querySelector('.mii-picker-list');
  const title = dialog.querySelector('#motion-picker-title');
  const hexForm = dialog.querySelector('.mii-picker-hex');
  const hexInput = hexForm.querySelector('input');
  const status = dialog.querySelector('.mii-picker-message');
  const controls = [];
  let active;

  function colorChip(color) {
    const chip = document.createElement('span');
    chip.className = 'mii-color-chip';
    chip.style.backgroundColor = color;
    chip.setAttribute('aria-hidden','true');
    return chip;
  }

  function update() {
    for (const {source,button,label,isColor} of controls) {
      const value = isColor ? source.value : source.selectedOptions[0]?.label ?? 'Choose';
      button.disabled = source.disabled;
      const text = document.createElement('span');
      text.className = 'mii-picker-value';
      text.textContent = value;
      const arrow = document.createElement('span');
      arrow.className = 'mii-picker-chevron';
      arrow.setAttribute('aria-hidden','true');
      button.replaceChildren(...(isColor ? [colorChip(source.value)] : []),text,arrow);
      button.setAttribute('aria-label',label + ': ' + value);
    }
  }

  function pick(value) {
    const {source} = active;
    source.value = value;
    dialog.close();
    source.dispatchEvent(new Event('change',{bubbles:true}));
    update();
  }

  function open(control) {
    active = control;
    const {source,label,isColor,button} = control;
    title.textContent = label;
    status.textContent = '';
    hexForm.hidden = !isColor;
    hexInput.value = isColor ? source.value : '';
    list.classList.toggle('is-palette',isColor);
    list.replaceChildren();
    const options = isColor ? colorSwatches.map(value=>[value,value,false]) :
      [...source.options].map(option=>[option.value,option.label,option.disabled]);
    for (const [value,name,disabled] of options) {
      const option = document.createElement('button');
      option.type = 'button';
      option.disabled = disabled;
      option.setAttribute('aria-pressed',String(source.value === value));
      option.textContent = name;
      if (isColor) option.prepend(colorChip(value));
      option.addEventListener('click',()=>pick(value));
      list.append(option);
    }
    button.setAttribute('aria-expanded','true');
    dialog.showModal();
    const selected = list.querySelector('[aria-pressed=true]:not(:disabled)');
    const fallback = list.querySelector('button:not(:disabled)');
    (selected ?? fallback ?? dialog.querySelector('.mii-picker-close')).focus();
    selected?.scrollIntoView({block:'nearest'});
  }

  for (const source of root.querySelectorAll('select[data-picker-label], input[data-paint-label]')) {
    const label = source.dataset.pickerLabel ?? source.dataset.paintLabel;
    const isColor = Boolean(source.dataset.paintLabel);
    source.hidden = true;
    const button = document.createElement('button');
    button.className = 'mii-picker-button';
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-expanded','false');
    const control = {source,button,label,isColor};
    button.addEventListener('click',()=>open(control));
    source.after(button);
    controls.push(control);
  }
  dialog.querySelector('.mii-picker-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{ if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close',()=>{
    if (!active) return;
    active.button.setAttribute('aria-expanded','false');
    if (!active.button.disabled) active.button.focus();
    active = null;
  });
  list.addEventListener('keydown',event=>{
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
    const items = [...list.querySelectorAll('button:not(:disabled)')];
    const index = items.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length-1 :
      (index+items.length+(event.key === 'ArrowDown' ? 1 : -1)) % items.length;
    items[next]?.focus();
    event.preventDefault();
  });
  hexForm.addEventListener('submit',event=>{
    event.preventDefault();
    const value = hexColor(hexInput.value.trim(),'');
    if (value) pick(value);
    else status.textContent = 'Enter a six-digit HEX color.';
  });
  return update;
}

