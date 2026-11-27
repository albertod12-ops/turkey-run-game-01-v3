// Keyboard + mouse input. Keys are edge-triggered for actions (jump / hide)
// and level-triggered for held movement (left / right / sprint / duck).
export function createInput() {
  const held = new Set();
  const pressed = new Set();
  const map = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowDown: 'duck', KeyS: 'duck',
    Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
    KeyH: 'hide', KeyM: 'mute', KeyR: 'restart', KeyP: 'pause',
  };
  function onKey(e, down) {
    const action = map[e.code];
    if (!action) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (down) {
      if (!held.has(action)) pressed.add(action);
      held.add(action);
    } else {
      held.delete(action);
    }
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  window.addEventListener('blur', () => { held.clear(); });
  return {
    isDown(action) { return held.has(action); },
    wasPressed(action) { return pressed.has(action); },
    consume(action) { pressed.delete(action); },
    endFrame() { pressed.clear(); },
    tap(action) { pressed.add(action); held.add(action); setTimeout(() => held.delete(action), 80); },
  };
}
