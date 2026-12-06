export function attachMobileControls({ movementInput, onInteract }) {
  const bindings = [
    ['btn-dpad-up', 'up'],
    ['btn-dpad-down', 'down'],
    ['btn-dpad-left', 'left'],
    ['btn-dpad-right', 'right']
  ];

  for (const [id, dir] of bindings) {
    const el = document.getElementById(id);
    if (!el) continue;

    const press = (e) => {
      e.preventDefault();
      movementInput[dir] = true;
    };
    const release = (e) => {
      e.preventDefault();
      movementInput[dir] = false;
    };

    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  document.getElementById('btn-mobile-interact')?.addEventListener('click', () => {
    onInteract();
  });
}
