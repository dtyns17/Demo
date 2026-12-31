import { describe, it, expect } from 'vitest';
import { levels, zones } from '../src/data/levels';

describe('Campaign data', () => {
  it('contains 22 missions across four zones', () => {
    expect(levels).toHaveLength(24);
    expect(zones).toHaveLength(4);
    expect(zones.map(zone => zone.levels.length)).toEqual([5,7,5,7]);
  });
  it('has a boss challenge at the end of every zone', () => {
    for (const zone of zones) expect(zone.levels.at(-1)?.boss).toBe(true);
  });
  it('defines mission goals and learning notes for every level', () => {
    for (const level of levels) {
      expect(level.initial.length).toBeGreaterThan(0);
      expect(level.expected.length).toBeGreaterThan(0);
      expect(level.mission.length).toBeGreaterThan(10);
      expect(level.concept.length).toBeGreaterThan(10); 
      expect(level.time).not.toBe('');
      expect(level.space).not.toBe('');
      expect(level.application).not.toBe('');
      expect(level.hint).not.toBe('');
    }
  });
});
