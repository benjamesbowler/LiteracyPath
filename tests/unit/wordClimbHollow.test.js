import test from 'node:test';
import assert from 'node:assert/strict';
import { climbHollowGeometry } from '../../src/components/learn/games/games/wordClimbSceneKit.js';

test('each hollow follows the trunk inside the climber’s contact clearance', () => {
  for (const width of [320, 920, 1400]) {
    for (let section = 0; section < 10; section++) {
      const geometry = climbHollowGeometry(section, width);
      const p = geometry.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const bark = -65 + Math.sqrt((width * .14) ** 2 - p.getX(i) ** 2);
        assert.ok(p.getZ(i) > bark && p.getZ(i) < bark + 6);
        assert.ok(p.getY(i) < 0 && p.getY(i) > -230);
      }
      geometry.dispose();
    }
  }
});
