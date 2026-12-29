// Table coordinates measure the ball center. Motion runs independently of the display frame rate.
const PoolSim = (() => {
  const R = 16, W = 1000, H = 500;
  const drag = 300, dt = 1 / 360;
  const ranges = [0, 390, 540, 740, 1200, 1650];

  function ball(p, vx = 0, vy = 0) {
    return { x: p.x, y: p.y, vx, vy, sunk: false, fall: null };
  }

  function snapshot(b) {
    return b && { x: b.x, y: b.y, sunk: b.sunk };
  }

  // A reduced model of the slide-to-roll transition. Greater cloth travel relative
  // to remaining energy produces natural follow and gradually erases backspin.
  // This is a teaching approximation, not a measured spin or cloth coefficient.
  function roll(hit, travel, speed) {
    const ratio = travel / Math.max(1, speed * speed / (2 * drag));
    const natural = 0.348 * Math.min(1, ratio) ** 1.45;
    if (hit === 'top') return 0.348 + 0.192 * Math.exp(-0.72 * ratio);
    if (hit === 'bottom') return natural - 0.7 * Math.exp(-0.5 * ratio);
    return natural;
  }

  function run({cue, object = null, angle = 0, power = 2, hit = 'center', factor = 1}) {
    const a = angle * Math.PI / 180;
    const v = Math.sqrt(2 * drag * ranges[power] * factor);
    const white = ball(cue, v * Math.cos(a), v * Math.sin(a));
    const target = object && ball(object);
    const frames = [], rails = [];
    let contact = null, distance = 0, t = 0;
    let english = hit === 'left' ? 1 : hit === 'right' ? -1 : 0;
    let event = false;
    function save() {
      frames.push({ t, cue: snapshot(white), object: snapshot(target) });
    }

    function cushion(b, side, nx, ny) {
      const px = b.x < 250 ? 0 : b.x > 750 ? W : W / 2;
      const py = b.y < H / 2 ? 0 : H;
      if (Math.hypot(b.x - px, b.y - py) <= (px === W / 2 ? 28 : 34)) {
        b.fall = { x: px, y: py, left: 24 };
        b.vx = b.vy = 0;
        event = true;
        return;
      }
      const inward = -(b.vx * nx + b.vy * ny);
      if (inward <= 0) return;
      rails.push({ t, x: b.x, y: b.y, ball: b === white ? 'cue' : 'object', side });
      event = true;
      // The tangential impulse from side spin acts only on cushion contact.
      const kick = b === white ? english * 0.4 * Math.exp(-distance / 3700) * inward : 0;
      if (b === white) english *= 0.25;
      const vx = b.vx + 2 * inward * nx - kick * ny;
      const vy = b.vy + 2 * inward * ny + kick * nx;
      const loss = Math.min(0.75, 0.93 * Math.hypot(b.vx, b.vy) / Math.hypot(vx, vy));
      b.vx = vx * loss;
      b.vy = vy * loss;
    }

    function move(b) {
      if (b.fall) {
        b.x += (b.fall.x - b.x) / b.fall.left;
        b.y += (b.fall.y - b.y) / b.fall.left;
        if (--b.fall.left === 0) {
          b.sunk = true;
          b.fall = null;
          event = true;
        }
        return;
      }
      const old = Math.hypot(b.vx, b.vy);
      if (!old) return;
      const ux = b.vx / old, uy = b.vy / old;
      const dx = ux ? ((ux < 0 ? R : W - R) - b.x) / ux : Infinity;
      const dy = uy ? ((uy < 0 ? R : H - R) - b.y) / uy : Infinity;
      const end = Math.max(0, old - dt * drag);
      const free = (old * old - end * end) / (2 * drag);
      // End the step on the rail rather than losing the excess travel.
      const length = Math.max(0, Math.min(free, dx, dy));
      const speed = length === free ? end : Math.sqrt(old * old - 2 * drag * length);
      b.x += length * ux;
      b.y += length * uy;
      b.vx = speed * ux;
      b.vy = speed * uy;
      if (length >= dx) {
        const left = ux < 0;
        b.x = left ? R : W - R;
        cushion(b, left ? 'left' : 'right', left ? 1 : -1, 0);
      }
      if (!b.fall && length >= dy) {
        const top = uy < 0;
        b.y = top ? R : H - R;
        cushion(b, top ? 'top' : 'bottom', 0, top ? 1 : -1);
      }
    }

    function collide(x, y) {
      if (white.sunk || white.fall || target.sunk || target.fall) return;
      let dx = target.x - white.x, dy = target.y - white.y;
      const d = Math.hypot(dx, dy);
      if (d >= 2 * R || d === 0) return;
      const rvx = white.vx - target.vx, rvy = white.vy - target.vy;
      const speed = Math.hypot(rvx, rvy);
      if (!speed || dx * rvx + dy * rvy <= 0) return;
      // Back up to the exact first point of contact, including glancing shots.
      const along = (dx * rvx + dy * rvy) / speed;
      const retreat = Math.sqrt(along * along + 4 * R * R - d * d) - along;
      white.x -= retreat * white.vx / speed;
      white.y -= retreat * white.vy / speed;
      target.x -= retreat * target.vx / speed;
      target.y -= retreat * target.vy / speed;
      dx = (target.x - white.x) / (2 * R);
      dy = (target.y - white.y) / (2 * R);
      let normal = rvx * dx + rvy * dy;
      let spin = 0;
      if (!contact) {
        contact = { t, x: white.x, y: white.y, fullness: Math.min(1, normal / speed) };
        const incoming = Math.sqrt(speed * speed + 2 * drag * retreat);
        white.vx *= incoming / speed;
        white.vy *= incoming / speed;
        normal *= incoming / speed;
        if (!rails.length) {
          const path = distance + Math.hypot(white.x - x, white.y - y);
          spin = normal * roll(hit, path, incoming);
        }
      }
      const impulse = normal * 0.986;
      white.vx += (spin - impulse) * dx;
      white.vy += (spin - impulse) * dy;
      target.vx += impulse * dx;
      target.vy += impulse * dy;
      event = true;
    }

    const active = b => b && (b.fall || b.vx || b.vy);
    save();
    for (let i = 1; i <= 1440; i++) {
      t = i * dt;
      event = false;
      const x = white.x, y = white.y;
      move(white);
      if (target) {
        move(target);
        collide(x, y);
      }
      distance += Math.hypot(white.x - x, white.y - y);
      const done = !active(white) && !active(target);
      if (done || event || i % 4 === 0) save();
      if (done) break;
    }
    return { frames, contact, rails, distance };
  }

  return { run };
})();
