import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ReservationCalendar from '../components/services/ReservationCalendar';

const mockReservation = {
  id: 'test-1',
  date: '2026-05-01',
  time: '10:00',
  pickup: 'Gare Saint-Roch',
  destination: 'Aéroport Montpellier',
  status: 'confirmé',
  driver: 'Dupont',
  vehicle: 'Tesla Model S'
};

describe('ReservationCalendar', () => {
  it('does not render when closed', () => {
    render(<ReservationCalendar isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText(/Mes Réservations/i)).toBeNull();
  });

  it('renders when open', () => {
    render(<ReservationCalendar isOpen={true} onClose={() => {}} />);
    expect(screen.getByText(/Mes Réservations/i)).toBeTruthy();
  });

  it('shows sample notice when no reservations provided', () => {
    render(<ReservationCalendar isOpen={true} onClose={() => {}} reservations={[]} />);
    expect(screen.getByText(/Exemples de réservations/i)).toBeTruthy();
  });

  it('hides sample notice when real reservations exist', () => {
    render(<ReservationCalendar isOpen={true} onClose={() => {}} reservations={[mockReservation]} />);
    expect(screen.queryByText(/Exemples de réservations/i)).toBeNull();
  });

  it('displays reservation details', () => {
    render(<ReservationCalendar isOpen={true} onClose={() => {}} reservations={[mockReservation]} />);
    expect(screen.getByText(/Gare Saint-Roch/i)).toBeTruthy();
    expect(screen.getByText(/Aéroport Montpellier/i)).toBeTruthy();
    expect(screen.getByText(/Dupont/i)).toBeTruthy();
    expect(screen.getByText(/Tesla Model S/i)).toBeTruthy();
  });

  it('renders sample data when no reservations prop provided', () => {
    render(<ReservationCalendar isOpen={true} onClose={() => {}} />);
    expect(screen.getAllByText(/Aéroport Montpellier-Méditerranée/i).length).toBeGreaterThan(0);
  });

  it('shows correct status icon for confirmé', () => {
    render(<ReservationCalendar isOpen={true} onClose={() => {}} reservations={[mockReservation]} />);
    expect(screen.getByText('✅')).toBeTruthy();
  });
});
