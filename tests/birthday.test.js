import test from 'node:test';
import assert from 'node:assert/strict';
import { shotForTiming } from '../src/lib/cricketRules.js';
import { getPrintGeometry } from '../src/lib/photoPrint.js';

test('timed batting rewards contact rather than a random shot choice', () => {
  assert.equal(shotForTiming(1), 6);
  assert.equal(shotForTiming(0.9), 4);
  assert.equal(shotForTiming(1.16), 2);
  assert.equal(shotForTiming(0.76), 1);
  assert.equal(shotForTiming(0.2), 0);
  assert.equal(shotForTiming(1.3), 0);
  assert.equal(shotForTiming(NaN), 0);
});

test('photo strip fits four distinct frames inside the printable paper', () => {
  const print = getPrintGeometry('strip', 4);
  assert.equal(print.frames.length, 4);
  assert.ok(print.height > print.width * 2);
  for (let i = 0; i < 4; i++) {
    const frame = print.frames[i];
    assert.ok(frame.x > 0 && frame.y > 0);
    assert.ok(frame.x + frame.size < print.width);
    assert.ok(frame.y + frame.size < print.height - 100);
    if (i > 0) assert.ok(frame.y > print.frames[i - 1].y + frame.size);
  }
});

test('six-photo contact sheet has two columns and three non-overlapping rows', () => {
  const { frames, width, height } = getPrintGeometry('grid', 6);
  assert.equal(frames.length, 6);
  assert.equal(frames[0].y, frames[1].y);
  assert.ok(frames[1].x > frames[0].x + frames[0].size);
  assert.ok(frames[2].y > frames[0].y + frames[0].size);
  assert.ok(frames[5].x + frames[5].size < width);
  assert.ok(frames[5].y + frames[5].size < height - 100);
});
