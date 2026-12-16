import { describe, it, expect } from 'vitest';
import { calculateDeliveryFee, formatCurrency } from './delivery.js';

describe('calculateDeliveryFee', () => {
  it('returns 150 for distances within 5km', () => {
    expect(calculateDeliveryFee(1)).toBe(150);
    expect(calculateDeliveryFee(3)).toBe(150);
    expect(calculateDeliveryFee(5)).toBe(150);
  });

  it('returns 300 for distances between 5km and 15km', () => {
    expect(calculateDeliveryFee(6)).toBe(300);
    expect(calculateDeliveryFee(10)).toBe(300);
    expect(calculateDeliveryFee(15)).toBe(300);
  });

  it('returns 500 for distances between 15km and 30km', () => {
    expect(calculateDeliveryFee(16)).toBe(500);
    expect(calculateDeliveryFee(25)).toBe(500);
    expect(calculateDeliveryFee(30)).toBe(500);
  });

  it('returns 800 for distances beyond 30km', () => {
    expect(calculateDeliveryFee(31)).toBe(800);
    expect(calculateDeliveryFee(100)).toBe(800);
  });

  it('throws an error for zero or negative distances', () => {
    expect(() => calculateDeliveryFee(0)).toThrow('Distance must be positive');
    expect(() => calculateDeliveryFee(-5)).toThrow('Distance must be positive');
  });
});

describe('formatCurrency', () => {
  it('formats a number with KES prefix', () => {
    expect(formatCurrency(1000)).toBe('KES 1,000');
    expect(formatCurrency(50)).toBe('KES 50');
  });

  it('formats large numbers with commas', () => {
    expect(formatCurrency(1000000)).toBe('KES 1,000,000');
  });
});

