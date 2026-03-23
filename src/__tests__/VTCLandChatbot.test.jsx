import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import VTCLandChatbot from '../components/services/VTCLandChatbot';

const defaultProps = {
  isOpen: true,
  onClose: () => {},
  onOpenCalculator: () => {},
  onOpenCalendar: () => {},
  onExecuteReservation: vi.fn()
};

describe('VTCLandChatbot', () => {
  it('renders greeting message when open', () => {
    render(<VTCLandChatbot {...defaultProps} />);
    expect(screen.getByText(/Bonjour ! Je suis votre assistant/i)).toBeTruthy();
  });

  it('does not render when closed', () => {
    render(<VTCLandChatbot {...defaultProps} isOpen={false} />);
    expect(screen.queryByText(/VTCLand Assistant/i)).toBeNull();
  });

  it('submitting reservation with valid data calls onExecuteReservation', async () => {
    const onExecuteReservation = vi.fn();
    render(<VTCLandChatbot {...defaultProps} onExecuteReservation={onExecuteReservation} />);

    fireEvent.click(screen.getByText(/Je veux réserver un VTC/i));

    const pickup = await screen.findByPlaceholderText(/Point de départ/i);
    const destination = screen.getByPlaceholderText(/Destination/i);
    fireEvent.change(pickup, { target: { value: 'Station A' } });
    fireEvent.change(destination, { target: { value: 'Station B' } });

    const dateInput = document.querySelector('input[type="date"]');
    if (dateInput) fireEvent.change(dateInput, { target: { value: '2027-01-15' } });

    fireEvent.click(screen.getByText(/Confirmer la réservation/i));

    await waitFor(() => {
      expect(onExecuteReservation).toHaveBeenCalled();
    });
  });

  it('shows error message when required fields are missing', async () => {
    render(<VTCLandChatbot {...defaultProps} />);
    fireEvent.click(screen.getByText(/Je veux réserver un VTC/i));
    await screen.findByPlaceholderText(/Point de départ/i, {}, { timeout: 2000 });

    fireEvent.click(screen.getByText(/Confirmer la réservation/i));

    await waitFor(() => {
      expect(screen.getByText(/Merci de renseigner au minimum/i)).toBeTruthy();
    });
  });

  it('shows error when date is in the past', async () => {
    render(<VTCLandChatbot {...defaultProps} />);
    fireEvent.click(screen.getByText(/Je veux réserver un VTC/i));

    const pickup = await screen.findByPlaceholderText(/Point de départ/i);
    const destination = screen.getByPlaceholderText(/Destination/i);
    fireEvent.change(pickup, { target: { value: 'A' } });
    fireEvent.change(destination, { target: { value: 'B' } });

    const dateInput = document.querySelector('input[type="date"]');
    if (dateInput) fireEvent.change(dateInput, { target: { value: '2020-01-01' } });

    fireEvent.click(screen.getByText(/Confirmer la réservation/i));

    await waitFor(() => {
      expect(screen.getByText(/date valide/i)).toBeTruthy();
    });
  });

  it('sends user message and receives bot response', async () => {
    render(<VTCLandChatbot {...defaultProps} />);
    const input = screen.getByPlaceholderText(/Tapez votre message/i);
    fireEvent.change(input, { target: { value: 'Quel est le prix ?' } });
    fireEvent.click(screen.getByRole('button', { name: /Envoyer le message/i }));

    await waitFor(() => {
      expect(screen.getByText(/Quel est le prix \?/i)).toBeTruthy();
    });
    await waitFor(() => {
      expect(screen.getByText(/tarif|devis/i)).toBeTruthy();
    }, { timeout: 2000 });
  });

  it('send button is disabled when input is empty', () => {
    render(<VTCLandChatbot {...defaultProps} />);
    const sendBtn = screen.getByRole('button', { name: /Envoyer le message/i });
    expect(sendBtn.disabled).toBe(true);
  });

  it('calls onClose when close button is clicked', () => {
    let closed = false;
    render(<VTCLandChatbot {...defaultProps} onClose={() => { closed = true; }} />);
    fireEvent.click(screen.getByText('✕'));
    expect(closed).toBe(true);
  });
});
