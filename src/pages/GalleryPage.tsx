import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';

export function GalleryPage() {
  const { pages, gallery, loading } = useStore();
  const cms = pages.gallery;
  const [selectedCat, setSelectedCat] = useState('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const galleryCategories = useMemo(() => {
    const unique = Array.from(new Set(gallery.map((g) => g.category)));
    return ['All', ...unique];
  }, [gallery]);

  const visibleItems = useMemo(() => {
    if (selectedCat === 'All') return gallery;
    return gallery.filter((g) => g.category === selectedCat);
  }, [gallery, selectedCat]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i === null ? null : (i + 1) % visibleItems.length));
      if (e.key === 'ArrowLeft')
        setActiveIndex((i) => (i === null ? null : (i - 1 + visibleItems.length) % visibleItems.length));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, visibleItems.length]);

  const activePhoto = activeIndex !== null ? visibleItems[activeIndex] : null;

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F4B41A]">{cms.subheading}</p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight">
              {cms.heading}
            </h1>
            <p className="mt-3 text-base text-[#DDD5CE] max-w-[54ch]">
              {cms.body}
            </p>
          </div>
          <EditPageButton pageKey="gallery" />
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-4">
            {galleryCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCat(cat);
                  setActiveIndex(null);
                }}
                className={`h-9 px-4 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-[#C8231D] text-white'
                    : 'bg-[#F2EFE9] text-[#3B2314] hover:bg-[#F4B41A]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-20 text-center text-sm text-[#61544B]">Loading gallery...</div>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="group text-left bg-white rounded-lg overflow-hidden border border-[#E4DFD5] hover:border-[#F4B41A] transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE9]">
                    <ResilientImage
                      src={item.image}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-[#EA6A10]">{item.category}</p>
                    <h2 className="mt-0.5 font-display text-base font-bold text-[#3B2314]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#61544B]">{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#161210]/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white hover:bg-[#C8231D] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-[#F4B41A] hover:text-[#161210] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % visibleItems.length)}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-[#F4B41A] hover:text-[#161210] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="max-w-4xl w-full bg-[#161210] rounded-lg overflow-hidden">
            <div className="aspect-[4/3] max-h-[72vh] w-full bg-black flex items-center justify-center">
              <ResilientImage
                src={activePhoto.image}
                alt={activePhoto.title}
                className="max-w-full max-h-[72vh] object-contain"
              />
            </div>
            <div className="p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F4B41A]">{activePhoto.title}</h3>
                <p className="text-sm text-[#CFC8C1]">{activePhoto.caption}</p>
              </div>
              <span className="text-xs text-[#A89F96] tabular-nums shrink-0">
                {activeIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
