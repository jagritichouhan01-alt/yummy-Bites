import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { useStore } from '../context/StoreContext';

const FAQ_ITEMS = [
  {
    q: 'Where is Yummy Bites located?',
    a: 'We are located in City Center, Dhanbad, Jharkhand, India. Check the Contact Us page for the embedded Google Map directions.',
  },
  {
    q: 'How are orders confirmed online?',
    a: 'When you submit checkout, your items and quantities are sent to our server, verified against current menu prices, saved into the kitchen dashboard, and returned with a confirmed Order Number (#YB-XXXX).',
  },
  {
    q: 'Are combo offers customizable?',
    a: 'Combo meals are curated for maximum savings and updated directly through our admin dashboard. For custom party platters or group requests, reach out through the Contact Us form.',
  },
  {
    q: 'Do you accept online card payments right now?',
    a: 'Online payment gateway credentials are not yet connected on this site. You can pay via Cash at the counter/on delivery or confirm UPI/QR payment during pickup or delivery.',
  },
  {
    q: 'Are prices inclusive of GST?',
    a: 'Menu prices are shown before GST. Applicable GST and any eligible delivery charge are calculated transparently in your Cart and Checkout summary.',
  },
  {
    q: 'How can the owner update menu items, photos, or prices?',
    a: 'Visit /admin and sign in with the restaurant admin password to add, edit, or delete menu items, upload individual dish photographs, update prices, manage combos, upload the official logo, and track incoming orders.',
  },
];

export function FaqPage() {
  const { pages } = useStore();
  const cms = pages.faq;
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F4B41A]">{cms.subheading}</p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold">
              {cms.heading}
            </h1>
          </div>
          <EditPageButton pageKey="faq" />
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 divide-y divide-[#E4DFD5] bg-white rounded-xl border border-[#E4DFD5] overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                >
                  <span className="font-display text-base sm:text-lg font-bold text-[#3B2314]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C8231D] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-[#61544B]">{item.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
