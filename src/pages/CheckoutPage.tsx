import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderMode, OrderRecord } from '../types';

export function CheckoutPage() {
  const { cart, cartSubtotal, settings, clearCart } = useStore();
  const [mode, setMode] = useState<OrderMode>('Takeaway');
  const [paymentMethod, setPaymentMethod] = useState<
    'Pay at Counter / Cash' | 'UPI / QR (Confirm on Delivery/Pickup)'
  >('Pay at Counter / Cash');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const deliveryFee =
    mode === 'Delivery' && settings.deliveryAvailable && cartSubtotal < settings.freeDeliveryThreshold
      ? settings.deliveryFee
      : 0;
  const gst = Math.round(cartSubtotal * settings.gstRate);
  const grandTotal = cartSubtotal + gst + deliveryFee;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!customerName.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter your full name and a valid 10-digit phone number.');
      return;
    }
    if (mode === 'Delivery' && address.trim().length < 6) {
      setError('Please enter your Dhanbad delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          paymentMethod,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: mode === 'Delivery' ? address.trim() : undefined,
          notes: notes.trim(),
          items: cart.map((entry) => ({
            refId: entry.refId,
            kind: entry.kind,
            quantity: entry.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Server could not confirm your order.');
      }

      // Confirm only after backend successfully stores and verifies the order
      setConfirmedOrder(data.order as OrderRecord);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="py-16 lg:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-xl border border-[#E4DFD5] p-8">
            <div className="flex items-center gap-3 text-[#1B6B3E]">
              <CheckCircle2 className="w-7 h-7" />
              <p className="text-sm font-semibold">Order confirmed by server</p>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold text-[#3B2314] tabular-nums">
              Order #{confirmedOrder.orderNumber}
            </h1>
            <p className="mt-2 text-sm text-[#61544B] leading-relaxed">
              Thank you, <span className="font-semibold text-[#3B2314]">{confirmedOrder.customerName}</span>. Your{' '}
              {confirmedOrder.mode.toLowerCase()} order has been saved and queued in our City Center, Dhanbad kitchen dashboard.
            </p>

            <div className="mt-6 border-t border-b border-[#E4DFD5] py-4 space-y-2 text-sm">
              {confirmedOrder.items.map((item) => (
                <div key={item.refId + item.kind} className="flex justify-between gap-4">
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-medium tabular-nums">₹{item.unitPrice * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-[#61544B]">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{confirmedOrder.subtotal}</span>
              </div>
              <div className="flex justify-between text-[#61544B]">
                <span>GST</span>
                <span className="tabular-nums">₹{confirmedOrder.gst}</span>
              </div>
              {confirmedOrder.deliveryFee > 0 && (
                <div className="flex justify-between text-[#61544B]">
                  <span>Delivery</span>
                  <span className="tabular-nums">₹{confirmedOrder.deliveryFee}</span>
                </div>
              )}
              <div className="flex justify-between text-[#3B2314] font-bold text-base pt-2 border-t border-[#E4DFD5]">
                <span>Total Payable ({confirmedOrder.paymentStatus})</span>
                <span className="tabular-nums">₹{confirmedOrder.total}</span>
              </div>
              <p className="text-xs text-[#61544B] pt-1">
                Payment method: {confirmedOrder.paymentMethod}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="h-11 px-6 rounded-md bg-[#C8231D] text-white text-sm font-semibold inline-flex items-center hover:bg-[#EA6A10] transition-colors"
              >
                Back to Menu
              </Link>
              <Link
                to="/"
                className="h-11 px-6 rounded-md border border-[#E4DFD5] text-sm font-medium text-[#3B2314] inline-flex items-center hover:bg-[#FAF9F6]"
              >
                Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Checkout</h1>
          <p className="mt-2 text-sm text-[#DDD5CE]">
            Prices and totals are verified on our server before your order is confirmed.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {cart.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E4DFD5] p-12 text-center max-w-lg mx-auto">
              <p className="font-display text-xl font-bold text-[#3B2314]">No items to checkout</p>
              <Link
                to="/menu"
                className="mt-5 h-11 px-6 rounded-md bg-[#C8231D] text-white text-sm font-semibold inline-flex items-center"
              >
                Browse Menu
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              noValidate
            >
              <div className="lg:col-span-7 bg-white rounded-xl border border-[#E4DFD5] p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#3B2314] mb-3">Order Type</h2>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Takeaway', 'Dine-in', 'Delivery'] as OrderMode[]).map((option) => {
                      const disabled = option === 'Delivery' && !settings.deliveryAvailable;
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={disabled}
                          onClick={() => setMode(option)}
                          className={`h-11 rounded-md border text-sm font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            mode === option
                              ? 'border-[#C8231D] bg-[#C8231D] text-white'
                              : 'border-[#E4DFD5] bg-[#FAF9F6] text-[#3B2314] hover:border-[#3B2314]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-[#3B2314]">Customer Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="co-name" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                        Full name *
                      </label>
                      <input
                        id="co-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-phone" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                        Mobile number *
                      </label>
                      <input
                        id="co-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314] tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="co-email" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                      Email (optional)
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="For order updates"
                      className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                    />
                  </div>

                  {mode === 'Delivery' && (
                    <div>
                      <label htmlFor="co-addr" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                        Delivery Address in Dhanbad *
                      </label>
                      <textarea
                        id="co-addr"
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / Flat, Street, Landmark, Dhanbad"
                        className="w-full p-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314] resize-none"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="co-notes" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                      Kitchen instructions (optional)
                    </label>
                    <input
                      id="co-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Less spicy, extra chutney..."
                      className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                    />
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">
                    Payment Method
                  </h2>
                  <p className="text-xs text-[#61544B] mb-3">
                    No fake card charging happens here. Online payment gateway integration can be added when merchant keys are ready—orders currently record as Pending Collection.
                  </p>
                  <div className="space-y-2">
                    {(['Pay at Counter / Cash', 'UPI / QR (Confirm on Delivery/Pickup)'] as const).map(
                      (pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setPaymentMethod(pm)}
                          className={`w-full text-left px-4 py-3 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                            paymentMethod === pm
                              ? 'border-[#3B2314] bg-[#FAF3DD] text-[#3B2314] font-semibold'
                              : 'border-[#E4DFD5] bg-white text-[#61544B]'
                          }`}
                        >
                          {pm}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {error && (
                  <p className="text-sm font-medium text-[#C8231D]" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <aside className="lg:col-span-5 bg-white rounded-xl border border-[#E4DFD5] p-6 sticky top-24">
                <h2 className="font-display text-xl font-bold text-[#3B2314]">Order Summary</h2>
                <div className="mt-4 divide-y divide-[#E4DFD5] max-h-72 overflow-y-auto">
                  {cart.map((entry) => (
                    <div key={entry.key} className="py-3 flex justify-between gap-3 text-sm">
                      <span>
                        {entry.quantity} × {entry.name}
                      </span>
                      <span className="font-medium tabular-nums shrink-0">
                        ₹{entry.unitPrice * entry.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-[#E4DFD5] space-y-2 text-sm">
                  <div className="flex justify-between text-[#61544B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">₹{cartSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#61544B]">
                    <span>GST ({Math.round(settings.gstRate * 100)}%)</span>
                    <span className="tabular-nums">₹{gst}</span>
                  </div>
                  {mode === 'Delivery' && (
                    <div className="flex justify-between text-[#61544B]">
                      <span>Delivery fee</span>
                      <span className="tabular-nums">{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-[#3B2314] pt-2 border-t border-[#E4DFD5]">
                    <span>Grand Total</span>
                    <span className="text-[#C8231D] tabular-nums">₹{grandTotal}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full h-12 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Confirming with server...' : `Place ${mode} Order · ₹${grandTotal}`}
                </button>
              </aside>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
