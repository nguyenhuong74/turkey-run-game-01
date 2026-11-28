// Keyboard and mouse input, unified into one queue of intents the game loop
// drains each frame: jump, slide, start/restart, and mute. Clicking the
// canvas counts as jump while playing (and as start on the menus), so the
// game is fully playable with the mouse alone too.
export class Input {
  constructor(canvas) {
    this.queue = [];
    this.jumpHeld = false;
    this.slideHeld = false;
    this.onKey = (e) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.queue.push('jump');
        this.jumpHeld = true;
        e.preventDefault();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.queue.push('slide');
        this.slideHeld = true;
        e.preventDefault();
      } else if (e.code === 'Enter' || e.code === 'KeyR') {
        this.queue.push('confirm');
      } else if (e.code === 'KeyM') {
        this.queue.push('mute');
      }
    };
    this.onKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.jumpHeld = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
    };
    this.onClick = () => {
      this.queue.push('click');
    };
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onClick);
    canvas.addEventListener('touchstart', this.onClick, { passive: true });
  }

  drain() {
    const out = this.queue;
    this.queue = [];
    return out;
  }
}
