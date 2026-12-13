import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { OrderProvider, useOrder } from '@/context/OrderContext';
import OrderConfirmationPage from '@/pages/OrderConfirmationPage';

vi.mock('@/lib/googleAdsTracking', () => ({ trackGoogleAdsPurchase: vi.fn() }));

const PlaceAndConfirm = ({ orderType }: { orderType: 'delivery' | 'pickup' }) => {
  const { placeOrder, currentOrder } = useOrder();
  return (
    <>
      {!currentOrder && (
        <button
          onClick={() =>
            placeOrder({
              items: [],
              customerName: 'Mia Muster',
              phone: '0791234567',
              address: 'Musterstrasse 1',
              orderType,
              paymentMethod: 'Bar',
              notes: '',
              totalPrice: 22.5,
            })
          }
        >
          bestellen
        </button>
      )}
      <OrderConfirmationPage />
    </>
  );
};

const confirm = (orderType: 'delivery' | 'pickup') =>
  render(
    <MemoryRouter>
      <OrderProvider>
        <PlaceAndConfirm orderType={orderType} />
      </OrderProvider>
    </MemoryRouter>,
  );

describe('Bei Abholung beträgt die geschätzte Zeit 5–10 Minuten', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('Eine Abholbestellung zeigt dem Kunden 5–10 Minuten als geschätzte Zeit', () => {
    confirm('pickup');
    fireEvent.click(screen.getByRole('button', { name: 'bestellen' }));
    expect(screen.getByText('Bestellung bestätigt!')).toBeInTheDocument();
    expect(screen.getByText(/5–10 Min/)).toBeInTheDocument();
  });

  it('Eine Lieferbestellung zeigt dem Kunden weiterhin 45 Minuten als geschätzte Zeit', () => {
    confirm('delivery');
    fireEvent.click(screen.getByRole('button', { name: 'bestellen' }));
    expect(screen.getByText('Bestellung bestätigt!')).toBeInTheDocument();
    expect(screen.getByText(/45 Min/)).toBeInTheDocument();
  });
});
