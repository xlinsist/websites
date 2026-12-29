const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, '../src/physics.js'), 'utf8');
const { run } = runInNewContext(source + '\nPoolSim');
const cue = { x: 380, y: 250 };
const object = { x: 610, y: 250 };

test('straight shots reproduce the stop, follow and draw lessons', () => {
  function travel(hit, power) {
    const { contact, frames } = run({ cue, object, hit, power });
    assert.equal(contact.x, object.x - 32);
    assert.equal(contact.fullness, 1);
    return frames.at(-1).cue.x - contact.x;
  }
  assert.ok(travel('center', 1) > 16);
  const slightFollow = travel('center', 2);
  assert.ok(slightFollow > 6 && slightFollow < 16);
  assert.ok(Math.abs(travel('center', 3)) < 6);
  assert.ok(travel('top', 2) > 32);
  assert.ok(travel('bottom', 2) < -32);
});

test('side spin changes only the rebound from the right cushion', () => {
  const [left, center, right] = ['left', 'center', 'right'].map(hit => {
    const { rails, frames } = run({ cue, power: 3, hit });
    assert.equal(rails[0].side, 'right');
    assert.equal(rails[0].y, cue.y);
    return frames.at(-1).cue.y;
  });
  assert.equal(center, cue.y);
  assert.ok(left < center && right > center);
  assert.ok(Math.abs(left + right - 2 * center) < 0.01);
});

test('a shot into a middle pocket sinks without reflecting', () => {
  const { frames, rails } = run({ cue: { x: 500, y: 250 }, angle: -90 });
  assert.equal(rails.length, 0);
  assert.equal(frames.at(-1).cue.sunk, true);
  assert.equal(frames.at(-1).cue.y, 0);
});
