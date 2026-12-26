import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const { cart, cartSubtotal, settings, updateCartQty, removeFromCart } = useStore();
  const gst = Math.round(cartSubtotal * settings.gstRate);
  const grandTotal = cartSubtotal + gst;

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Your Cart</h1>
          <p className="mt-2 text-sm text-[#DDD5CE]">
            Review your items, adjust quantities, and proceed to checkout.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {cart.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E4DFD5] py-20 px-6 text-center max-w-xl mx-auto">
              <h2 className="font-display text-2xl font-bold text-[#3B2314]">Your cart is empty</h2>
              <p className="mt-2 text-sm text-[#61544B]">
                Explore our pizzas, burgers, momos, noodles, shakes, and combo meals to get started.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/menu"
                  className="h-11 px-6 rounded-md bg-[#C8231D] text-white text-sm font-semibold inline-flex items-center hover:bg-[#EA6A10] transition-colors"
                >
                  Browse Menu
                </Link>
                <Link
                  to="/offers"
                  className="h-11 px-6 rounded-md bg-[#F4B41A] text-[#161210] text-sm font-semibold inline-flex items-center hover:bg-[#ffd052] transition-colors"
                >
                  View Combos
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Items List */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-[#E4DFD5] divide-y divide-[#E4DFD5]">
                {cart.map((entry) => (
                  <div
                    key={entry.key}
                    className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-16 rounded-md overflow-hidden bg-[#F2EFE9] shrink-0">
                        <ResilientImage
                          src={entry.image}
                          alt={entry.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#EA6A10] font-semibold">
                          {entry.kind === 'offer' ? 'Combo Offer' : entry.subtitle || 'Menu Item'}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#3B2314] truncate">
                          {entry.name}
                        </h3>
                        <p className="text-sm text-[#61544B] tabular-nums">₹{entry.unitPrice} each</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                      <div className="flex items-center border border-[#E4DFD5] rounded-md h-9">
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.key, -1)}
                          aria-label={`Decrease quantity of ${entry.name}`}
                          className="w-9 h-full flex items-center justify-center hover:bg-[#F2EFE9] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.key, 1)}
                          aria-label={`Increase quantity of ${entry.name}`}
                          className="w-9 h-full flex items-center justify-center hover:bg-[#F2EFE9] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="w-20 text-right font-bold text-[#3B2314] tabular-nums">
                        ₹{entry.unitPrice * entry.quantity}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeFromCart(entry.key)}
                        aria-label={`Remove ${entry.name}`}
                        className="p-2 text-[#61544B] hover:text-[#C8231D] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <aside className="lg:col-span-4 bg-white rounded-xl border border-[#E4DFD5] p-6 sticky top-24">
                <h2 className="font-display text-xl font-bold text-[#3B2314]">Order Summary</h2>
                <div className="mt-5 space-y-3 text-sm border-b border-[#E4DFD5] pb-4">
                  <div className="flex justify-between">
                    <span className="text-[#61544B]">Items subtotal</span>
                    <span className="font-medium tabular-nums">₹{cartSubtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#61544B]">
                      Estimated GST ({Math.round(settings.gstRate * 100)}%)
                    </span>
                    <span className="font-medium tabular-nums">₹{gst}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#61544B]">
                    <span>Delivery fee</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-baseline">
                  <span className="font-semibold text-[#3B2314]">Estimated Total</span>
                  <span className="font-display text-2xl font-bold text-[#C8231D] tabular-nums">
                    ₹{grandTotal}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  className="mt-6 w-full h-12 rounded-md bg-[#C8231D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#EA6A10] transition-colors"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/menu"
                  className="mt-3 w-full h-10 rounded-md border border-[#E4DFD5] text-sm font-medium text-[#3B2314] inline-flex items-center justify-center hover:bg-[#FAF9F6] transition-colors"
                >
                  Add more items
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
