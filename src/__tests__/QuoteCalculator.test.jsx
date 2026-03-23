import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import QuoteCalculator from '../components/services/QuoteCalculator';

describe('QuoteCalculator', () => {
  it('renders when open', () => {
    render(<QuoteCalculator isOpen={true} onClose={() => {}} />);
    expect(screen.getByText(/Calculateur de Devis/i)).toBeTruthy();
  });

  it('does not render when closed', () => {
    render(<QuoteCalculator isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText(/Calculateur de Devis/i)).toBeNull();
  });

  it('shows inline error when fields are empty and calculate is clicked', () => {
    render(<QuoteCalculator isOpen={true} onClose={() => {}} />);
    fireEvent.click(screen.getByText(/Calculer le devis/i));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText(/Veuillez renseigner les adresses/i)).toBeTruthy();
  });

  it('clears error and calculates when both addresses are filled', async () => {
    render(<QuoteCalculator isOpen={true} onClose={() => {}} />);

    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[0], { target: { value: 'Montpellier Gare' } });
    fireEvent.change(inputs[1], { target: { value: 'Aéroport Montpellier' } });
    fireEvent.click(screen.getByText(/Calculer le devis/i));

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText(/Calcul en cours/i)).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText(/Total estimé/i)).toBeTruthy();
    }, { timeout: 3000 });
  });

  it('calls onClose when close button is clicked', () => {
    let closed = false;
    render(<QuoteCalculator isOpen={true} onClose={() => { closed = true; }} />);
    fireEvent.click(screen.getByText('✕'));
    expect(closed).toBe(true);
  });

  it('toggles optional service selection', () => {
    render(<QuoteCalculator isOpen={true} onClose={() => {}} />);
    const siègeDynfant = screen.getByText(/Siège enfant/i).closest('.service-option');
    expect(siègeDynfant.classList.contains('selected')).toBe(false);
    fireEvent.click(siègeDynfant);
    expect(siègeDynfant.classList.contains('selected')).toBe(true);
    fireEvent.click(siègeDynfant);
    expect(siègeDynfant.classList.contains('selected')).toBe(false);
  });

  it('changes vehicle type selection', () => {
    render(<QuoteCalculator isOpen={true} onClose={() => {}} />);
    const premium = screen.getByText(/Véhicule Premium/i).closest('.vehicle-option');
    fireEvent.click(premium);
    expect(premium.classList.contains('selected')).toBe(true);
  });
});
