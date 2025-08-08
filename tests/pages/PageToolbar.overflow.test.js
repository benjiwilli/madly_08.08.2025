import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PageToolbar } from '../../src/components/shims/index.jsx';

describe('PageToolbar overflow tabs', () => {
  it('shows overflow menu when more than 5 tabs and moves extras to More', () => {
    const tabs = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
      { id: 'd', label: 'D' },
      { id: 'e', label: 'E' },
      { id: 'f', label: 'F' },
    ];
    render(<PageToolbar title="Test" tabs={tabs} activeTab="a" onTabChange={()=>{}} />);

    // Only first five visible
    expect(screen.getByRole('tab', { name: 'A' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'E' })).toBeInTheDocument();
    // Sixth should be in overflow
    expect(screen.queryByRole('tab', { name: 'F' })).toBeNull();

    // Open overflow
    fireEvent.click(screen.getByRole('button', { name: /more/i }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'F' })).toBeInTheDocument();
  });
});


