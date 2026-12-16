import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Greeting from './Greeting';

describe('Greeting', () => {
  it('shows a prompt when no name is provided', () => {
    render(<Greeting />);
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
  });

  it('shows a greeting when a name is provided', () => {
    render(<Greeting name="Wanjiku" />);
    expect(screen.getByText('Hello, Wanjiku!')).toBeInTheDocument();
    expect(screen.getByText('Welcome to Mctaba Academy.')).toBeInTheDocument();
  });

  it('does not show the prompt when a name is provided', () => {
    render(<Greeting name="Ochieng" />);
    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument();
  });
});

