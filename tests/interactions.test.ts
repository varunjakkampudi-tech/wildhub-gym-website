import { describe, expect, it } from 'vitest';
import { swipeStep } from '../src/ui/interactions';

describe('swipeStep (lightbox touch swipe)', () => {
  it('swipe left past 40px goes to the next image', () => {
    expect(swipeStep(200, 100, 150, 100)).toBe(1);
    expect(swipeStep(200, 100, 100, 120)).toBe(1);
  });

  it('swipe right past 40px goes to the previous image', () => {
    expect(swipeStep(100, 100, 150, 100)).toBe(-1);
    expect(swipeStep(100, 100, 200, 80)).toBe(-1);
  });

  it('short or exactly-threshold gestures do not step', () => {
    expect(swipeStep(100, 100, 100, 100)).toBe(0);
    expect(swipeStep(100, 100, 130, 100)).toBe(0);
    expect(swipeStep(100, 100, 140, 100)).toBe(0);
    expect(swipeStep(140, 100, 100, 100)).toBe(0);
  });

  it('vertical-dominant gestures never step (scroll stays scroll)', () => {
    expect(swipeStep(100, 100, 160, 220)).toBe(0);
    expect(swipeStep(100, 220, 40, 100)).toBe(0);
    expect(swipeStep(100, 100, 160, 160)).toBe(0);
  });
});
