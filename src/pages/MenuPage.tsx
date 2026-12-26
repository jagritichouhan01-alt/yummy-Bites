import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Minus, Plus, Search, X } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';

export function MenuPage() {
  const { pages, categories, menu, loading, error, addToCart, updateCartQty, getCartQtyByRef } = useStore();
  const cms = pages.menu;
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSlug = searchParams.get('category') || 'all';

  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const handleSelectCategory = (slug: string) => {
    setSelectedSlug(slug);
    if (slug === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeCat = categories.find((c) => c.slug === selectedSlug);
    return menu.filter((item) => {
      if (!item.available) return false;
      if (selectedSlug !== 'all' && activeCat && item.categoryId !== activeCat.id) return false;
      if (vegOnly && !item.isVeg) return false;
      if (q) {
        const catName = categories.find((c) => c.id === item.categoryId)?.name ?? '';
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categories, menu, selectedSlug, vegOnly, searchQuery]);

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
          <EditPageButton pageKey="menu" />
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E4DFD5]">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                className={`h-9 px-4 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedSlug === 'all'
                    ? 'bg-[#C8231D] text-white'
                    : 'bg-[#F2EFE9] text-[#3B2314] hover:bg-[#F4B41A]/40'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`h-9 px-4 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedSlug === cat.slug
                      ? 'bg-[#C8231D] text-white'
                      : 'bg-[#F2EFE9] text-[#3B2314] hover:bg-[#F4B41A]/40'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-[#61544B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search menu..."
                  aria-label="Search menu items"
                  className="w-full sm:w-56 h-10 pl-9 pr-8 rounded-md border border-[#E4DFD5] bg-white text-sm focus:outline-none focus:border-[#3B2314]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#61544B] hover:text-[#161210] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setVegOnly((prev) => !prev)}
                aria-pressed={vegOnly}
                className={`h-10 px-4 rounded-md border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  vegOnly
                    ? 'border-[#1B6B3E] bg-[#1B6B3E] text-white'
                    : 'border-[#E4DFD5] bg-white text-[#3B2314] hover:border-[#3B2314]'
                }`}
              >
                {vegOnly ? 'Veg Only On' : 'Veg Only'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-sm text-[#61544B]">Loading menu...</div>
          ) : error ? (
            <div className="py-20 text-center text-sm text-[#C8231D]">{error}</div>
          ) : filteredMenu.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-xl font-bold text-[#3B2314]">No dishes found</p>
              <p className="mt-2 text-sm text-[#61544B]">Try switching categories or clearing your search.</p>
              <button
                type="button"
                onClick={() => {
                  handleSelectCategory('all');
                  setSearchQuery('');
                  setVegOnly(false);
                }}
                className="mt-4 h-10 px-5 rounded-md bg-[#3B2314] text-white text-sm font-semibold cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMenu.map((item) => {
                const catName = categories.find((c) => c.id === item.categoryId)?.name ?? 'Special';
                const qty = getCartQtyByRef(item.id, 'menu');
                const cartKey = `menu::${item.id}`;

                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-lg overflow-hidden border border-[#E4DFD5] flex flex-col hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[4/3] bg-[#F2EFE9] overflow-hidden">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-[#61544B]">
                          {catName}
                          <span aria-hidden="true"> · </span>
                          <span
                            className={
                              item.isVeg
                                ? 'text-[#1B6B3E] font-semibold'
                                : 'text-[#C8231D] font-semibold'
                            }
                          >
                            {item.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{item.prepTime}</span>
                        </p>

                        <div className="mt-1.5 flex items-baseline justify-between gap-3">
                          <h2 className="font-display text-lg font-bold text-[#3B2314]">
                            {item.name}
                          </h2>
                          <span className="text-base font-bold text-[#C8231D] tabular-nums shrink-0">
                            ₹{item.price}
                          </span>
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-[#61544B]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#E4DFD5] flex items-center justify-between gap-3">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                key: cartKey,
                                refId: item.id,
                                kind: 'menu',
                                name: item.name,
                                unitPrice: item.price,
                                image: item.image,
                                subtitle: catName,
                              })
                            }
                            className="w-full h-10 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] transition-colors cursor-pointer"
                          >
                            Add to Cart
                          </button>
                        ) : (
                          <div className="w-full flex items-center justify-between h-10 rounded-md bg-[#3B2314] text-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => updateCartQty(cartKey, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-12 h-full flex items-center justify-center hover:bg-[#C8231D] transition-colors cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-sm font-semibold tabular-nums">
                              {qty} in cart
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(cartKey, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-12 h-full flex items-center justify-center hover:bg-[#EA6A10] transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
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
