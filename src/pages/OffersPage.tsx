import { Check } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';

export function OffersPage() {
  const { pages, offers, loading, addToCart } = useStore();
  const cms = pages.offers;

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F4B41A]">{cms.subheading}</p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight">
              {cms.heading}
            </h1>
            <p className="mt-3 text-base text-[#DDD5CE] max-w-[56ch]">
              {cms.body}
            </p>
          </div>
          <EditPageButton pageKey="offers" />
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="py-20 text-center text-sm text-[#61544B]">Loading combos...</div>
          ) : offers.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#61544B]">
              No active combo offers right now. Check back soon!
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {offers.map((offer) => {
                const savings = Math.max(0, offer.originalPrice - offer.price);
                return (
                  <article
                    key={offer.id}
                    className="bg-white rounded-xl overflow-hidden border border-[#E4DFD5] flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div
                        className={`grid gap-0.5 bg-[#E4DFD5] aspect-[16/9] ${
                          offer.images.length >= 4
                            ? 'grid-cols-2 grid-rows-2'
                            : offer.images.length === 3
                              ? 'grid-cols-3'
                              : offer.images.length === 2
                                ? 'grid-cols-2'
                                : 'grid-cols-1'
                        }`}
                      >
                        {offer.images.slice(0, 4).map((img, i) => (
                          <div key={img + i} className="overflow-hidden bg-[#F2EFE9]">
                            <ResilientImage
                              src={img}
                              alt={`${offer.title} dish ${i + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="p-6">
                        <p className="text-xs font-semibold text-[#EA6A10]">
                          {offer.subtitle}
                          {savings > 0 && ` · Save ₹${savings}`}
                        </p>
                        <h2 className="mt-1 font-display text-2xl font-bold text-[#3B2314]">
                          {offer.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#61544B]">
                          {offer.description}
                        </p>

                        {offer.itemsIncluded.length > 0 && (
                          <ul className="mt-5 pt-4 border-t border-[#E4DFD5] space-y-2 text-sm text-[#3B2314]">
                            {offer.itemsIncluded.map((line) => (
                              <li key={line} className="flex items-start gap-2">
                                <Check className="w-4 h-4 text-[#1B6B3E] shrink-0 mt-0.5" />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-[#FAF9F6] border-t border-[#E4DFD5] flex items-center justify-between gap-4">
                      <div>
                        <span className="text-2xl font-bold text-[#C8231D] tabular-nums">
                          ₹{offer.price}
                        </span>
                        {offer.originalPrice > offer.price && (
                          <span className="ml-2 text-sm text-[#61544B] line-through tabular-nums">
                            ₹{offer.originalPrice}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            key: `offer::${offer.id}`,
                            refId: offer.id,
                            kind: 'offer',
                            name: offer.title,
                            unitPrice: offer.price,
                            image: offer.images[0],
                            subtitle: offer.subtitle,
                          })
                        }
                        className="h-11 px-6 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Add Combo to Cart
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
