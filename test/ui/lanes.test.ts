import { describe, expect, it } from 'vitest';
import type { Stick } from '../../src/core/page';
import { axis, place, stickFacts, tickLabel } from '../../ui/src/parts/axis';

const sticksOf = (...totals: number[]): Stick[] => totals.map((t) => ({ expected: 60, making: t, fixing: 0, use: 'asis' }));

describe('the time axis', () => {
  it('ends the axis just after the longest stick, on whole hours', () => {
    expect(axis(sticksOf(300, 270, 45))).toEqual({ end: 320, ticks: [0, 60, 120, 180, 240, 300], cut: false });
  });
  it('cuts the axis when one of ten or more sticks dwarfs the rest', () => {
    const nine = [300, 120, 60, 60, 60, 60, 60, 60, 60];
    expect(axis(sticksOf(1500, ...nine))).toMatchObject({ end: 320, cut: true });
    expect(axis(sticksOf(1500, 300, 60))).toMatchObject({ end: 1600, cut: false });
  });
  it('chooses wider steps for long work', () => {
    expect(axis(sticksOf(1200, 1100)).ticks).toEqual([0, 240, 480, 720, 960, 1200]);
  });
  it('uses quarter hours for short work', () => {
    expect(axis(sticksOf(60, 20))).toEqual({ end: 64, ticks: [0, 15, 30, 45, 60], cut: false });
  });
  it('counts making and fixing together', () => {
    expect(axis([{ expected: 60, making: 150, fixing: 150, use: 'fixed' }]).end).toBe(320);
  });
  it('still draws an axis with no sticks', () => {
    expect(axis([])).toEqual({ end: 64, ticks: [0, 15, 30, 45, 60], cut: false });
  });
});

describe('a stick', () => {
  it('places its parts as shares of the axis, and stops at the edge', () => {
    expect(place({ expected: 60, making: 160, fixing: 80, use: 'fixed' }, 320)).toEqual({ making: 50, fixing: 25, over: false });
    expect(place({ expected: 60, making: 1200, fixing: 300, use: 'fixed' }, 320)).toEqual({ making: 100, fixing: 0, over: true });
    expect(place({ expected: 60, making: 240, fixing: 160, use: 'fixed' }, 320)).toEqual({ making: 75, fixing: 25, over: true });
  });
  it('tells its facts in words', () => {
    expect(stickFacts({ expected: 60, making: 45, fixing: 0, use: 'asis' })).toBe('45 min making. Used as it was. Expected 60 min.');
    expect(stickFacts({ expected: 90, making: 90, fixing: 120, use: 'fixed' })).toBe('1 h 30 making, 2 h fixing. Small fixes. Expected 1 h 30.');
    expect(stickFacts({ expected: 120, making: 60, fixing: 45, use: 'redone' })).toBe('60 min making, 45 min fixing. Redone. Expected 2 h.');
  });
  it('labels the axis in hours, or minutes below an hour', () => {
    expect([0, 15, 60, 120, 90].map(tickLabel)).toEqual(['0', '15 min', '1 h', '2 h', '1 h 30']);
  });
});
