import { describe, it, expect } from 'vitest';
import { validateEmail, validatePassword } from './validators.js';

describe('validateEmail', () => {
  it('returns valid for a correct email', () => {
    const result = validateEmail('wanjiku@gmail.com');
    expect(result.valid).toBe(true);
    expect(result.error).toBeNull();
  });

  it('returns error for missing email', () => {
    const result = validateEmail('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Email is required');
  });

  it('returns error for invalid format', () => {
    const result = validateEmail('not-an-email');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Invalid email format');
  });

  it('rejects email without domain', () => {
    const result = validateEmail('user@');
    expect(result.valid).toBe(false);
  });
});

describe('validatePassword', () => {
  it('accepts a strong password', () => {
    const result = validatePassword('Str0ngPass');
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects short passwords', () => {
    const result = validatePassword('Ab1');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must be at least 8 characters');
  });

  it('requires an uppercase letter', () => {
    const result = validatePassword('lowercase123');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain an uppercase letter');
  });

  it('requires a number', () => {
    const result = validatePassword('NoNumbers');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain a number');
  });

  it('returns multiple errors for very weak passwords', () => {
    const result = validatePassword('abc');
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });
});

