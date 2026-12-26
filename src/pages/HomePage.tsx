import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, MapPin, ShieldCheck, Star, Timer } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { ResilientImage } from '../components/ResilientImage';
import { YummyLogo } from '../components/YummyLogo';
import { useStore } from '../context/StoreContext';

const HERO_IMAGE = '/src/assets/images/hero_yummy_bites_spread_1798303102580.jpg';

const WHY_CHOOSE_US = [
  {
    icon: Flame,
    title: 'Freshly Prepared',
    detail: 'Every pizza, burger, momo, and noodle bowl is cooked to order when you place it.',
  },
  {
    icon: ShieldCheck,
    title: 'Clean & Hygienic',
    detail: 'Strict kitchen cleanliness, fresh vegetables, and quality-checked cooking oils.',
  },
  {
    icon: Timer,
    title: 'Quick Service',
    detail: 'Hot takeaway and dine-in orders prepared efficiently in City Center, Dhanbad.',
  },
  {
    icon: CheckCircle2,
    title: 'Honest ₹ Pricing',
    detail: 'Transparent prices with value combo deals crafted for friends and families.',
  },
];

export function HomePage() {
  const { settings, pages, categories, menu, offers, reviews, addToCart, refreshStorefront } = useStore();
  const cms = pages.home;
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const bestsellers = menu.filter((item) => item.available && item.bestseller).slice(0, 6);
  const spotlightOffers = offers.slice(0, 3);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReviewMsg('');
    if (!reviewerName.trim() || !comment.trim()) {
      setReviewMsg('Please enter your name and a short review.');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: reviewerName.trim(), rating, comment: comment.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit review.');
      setReviewerName('');
      setComment('');
      setRating(5);
      setReviewMsg('Thank you for sharing your honest review!');
      await refreshStorefront();
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Unable to save review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-[#161210] text-white overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="mb-5 flex items-center justify-between gap-3 flex-wrap">
              <YummyLogo size="lg" inverted />
              <EditPageButton pageKey="home" label="Edit Home Page" />
            </div>

            <p className="text-sm font-semibold text-[#F4B41A]">
              {cms.subheading || settings.tagline} · {settings.location}
            </p>

            <h1 className="mt-3 font-display text-[clamp(2.4rem,4.8vw,4rem)] font-bold leading-[1.05] tracking-tight">
              {cms.heading}
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#DDD5CE] max-w-[46ch]">
              {cms.body}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 h-12 px-7 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] transition-colors whitespace-nowrap"
              >
                {cms.ctaText || 'Order Now'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-md bg-[#F4B41A] text-[#161210] text-sm font-semibold hover:bg-[#ffd052] transition-colors whitespace-nowrap"
              >
                {cms.extraLine || 'Explore Menu & Combos'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px] rounded-xl overflow-hidden border border-[#F4B41A]/35 shadow-2xl">
              <ResilientImage
                src={HERO_IMAGE}
                alt="Yummy Bites food spread with burger, tandoori paneer pizza, momos, loaded fries, and cold coffee"
                fallbackTitle="Yummy Bites Spread"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Popular Food Categories */}
      <section className="py-16 lg:py-20 bg-white border-b border-[#E4DFD5]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#EA6A10]">Browse by craving</p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#3B2314]">
                Popular Categories
              </h2>
            </div>
            <Link
              to="/menu"
              className="text-sm font-semibold text-[#C8231D] hover:text-[#EA6A10] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              View full menu
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat) => {
              const sampleItem = menu.find((m) => m.categoryId === cat.id);
              return (
                <Link
                  key={cat.id}
                  to={`/menu?category=${encodeURIComponent(cat.slug)}`}
                  className="group rounded-lg overflow-hidden border border-[#E4DFD5] bg-[#FAF9F6] hover:border-[#F4B41A] transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#F2EFE9] overflow-hidden">
                    {sampleItem ? (
                      <ResilientImage
                        src={sampleItem.image}
                        alt={cat.name}
                        fallbackTitle={cat.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-display font-bold text-[#3B2314] p-4 text-center">
                        {cat.name}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold text-[#3B2314] group-hover:text-[#C8231D] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#61544B] line-clamp-1">{cat.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bestselling Food Cards */}
      <section className="py-16 lg:py-20 bg-[#FAF9F6]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#C8231D]">Customer favourites</p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#3B2314]">
                Bestselling Dishes
              </h2>
            </div>
            <Link
              to="/menu"
              className="text-sm font-semibold text-[#3B2314] hover:text-[#C8231D] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              See all dishes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bestsellers.map((item) => {
              const catName = categories.find((c) => c.id === item.categoryId)?.name ?? 'Fast Food';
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
                        <span className={item.isVeg ? 'text-[#1B6B3E] font-semibold' : 'text-[#C8231D] font-semibold'}>
                          {item.isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </p>
                      <div className="mt-1.5 flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-lg font-bold text-[#3B2314]">{item.name}</h3>
                        <span className="text-base font-bold text-[#C8231D] tabular-nums shrink-0">
                          ₹{item.price}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#61544B] line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          key: `menu::${item.id}`,
                          refId: item.id,
                          kind: 'menu',
                          name: item.name,
                          unitPrice: item.price,
                          image: item.image,
                          subtitle: catName,
                        })
                      }
                      className="mt-5 w-full h-10 rounded-md bg-[#3B2314] text-white text-sm font-semibold hover:bg-[#C8231D] transition-colors cursor-pointer"
                    >
                      Add to Cart · ₹{item.price}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Special Offers & Combos */}
      <section className="py-16 lg:py-20 bg-[#3B2314] text-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#F4B41A]">Value meal deals</p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
                Special Offers &amp; Combos
              </h2>
            </div>
            <Link
              to="/offers"
              className="text-sm font-semibold text-[#F4B41A] hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              View all combos
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {spotlightOffers.map((offer) => {
              const savings = Math.max(0, offer.originalPrice - offer.price);
              return (
                <article
                  key={offer.id}
                  className="bg-white text-[#161210] rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="grid grid-cols-3 gap-0.5 bg-[#E4DFD5] aspect-[16/9]">
                      {offer.images.slice(0, 3).map((img, i) => (
                        <div key={img + i} className="overflow-hidden bg-[#F2EFE9]">
                          <ResilientImage src={img} alt={offer.title} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-semibold text-[#EA6A10]">
                        {offer.subtitle}
                        {savings > 0 && ` · Save ₹${savings}`}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-[#3B2314]">{offer.title}</h3>
                      <p className="mt-2 text-sm text-[#61544B] leading-relaxed">{offer.description}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-lg font-bold text-[#C8231D] tabular-nums">₹{offer.price}</span>
                      {offer.originalPrice > offer.price && (
                        <span className="ml-2 text-xs text-[#61544B] line-through tabular-nums">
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
                      className="h-9 px-4 rounded-md bg-[#EA6A10] text-white text-xs font-semibold hover:bg-[#C8231D] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Add Combo
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 lg:py-20 bg-white border-b border-[#E4DFD5]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#EA6A10]">The Yummy Bites promise</p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#3B2314]">
              Why Choose Us?
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_US.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="pt-5 border-t-2 border-[#F4B41A]">
                  <Icon className="w-6 h-6 text-[#C8231D]" strokeWidth={1.8} />
                  <h3 className="mt-4 font-display text-lg font-bold text-[#3B2314]">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#61544B]">{feat.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Reviews (Only Genuine Reviews) */}
      <section className="py-16 lg:py-20 bg-[#FAF9F6] border-b border-[#E4DFD5]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#EA6A10]">Verified customer feedback</p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#3B2314]">
              Customer Reviews
            </h2>

            {reviews.length === 0 ? (
              <div className="mt-6 p-8 rounded-lg bg-white border border-[#E4DFD5]">
                <p className="font-display text-lg font-bold text-[#3B2314]">
                  No reviews posted yet
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#61544B]">
                  We only display genuine customer feedback—no fabricated ratings or fake testimonials. Dined with us at City Center, Dhanbad? Be the first to share your honest experience!
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {reviews.slice(0, 6).map((rev) => (
                  <article key={rev.id} className="p-6 rounded-lg bg-white border border-[#E4DFD5]">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-[#3B2314]">{rev.customerName}</p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA6A10] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#F4B41A] text-[#F4B41A]" />
                        {rev.rating} / 5
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#61544B]">{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-lg border border-[#E4DFD5]">
            <h3 className="font-display text-xl font-bold text-[#3B2314]">Leave a genuine review</h3>
            <p className="mt-1 text-sm text-[#61544B]">Your real feedback helps us serve Dhanbad better.</p>
            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-3.5">
              <div>
                <label htmlFor="rev-name" className="block text-xs font-semibold text-[#3B2314] mb-1">
                  Your name
                </label>
                <input
                  id="rev-name"
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                />
              </div>
              <div>
                <label htmlFor="rev-rating" className="block text-xs font-semibold text-[#3B2314] mb-1">
                  Rating
                </label>
                <select
                  id="rev-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm bg-white focus:outline-none focus:border-[#3B2314]"
                >
                  <option value={5}>5 — Excellent</option>
                  <option value={4}>4 — Very Good</option>
                  <option value={3}>3 — Good</option>
                  <option value={2}>2 — Fair</option>
                  <option value={1}>1 — Needs Improvement</option>
                </select>
              </div>
              <div>
                <label htmlFor="rev-comment" className="block text-xs font-semibold text-[#3B2314] mb-1">
                  Your experience
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you ordered..."
                  className="w-full p-3 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314] resize-none"
                />
              </div>
              {reviewMsg && <p className="text-xs font-medium text-[#C8231D]">{reviewMsg}</p>}
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full h-10 rounded-md bg-[#3B2314] text-white text-sm font-semibold hover:bg-[#C8231D] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Contact & Location Callout */}
      <section className="py-14 bg-[#F4B41A] text-[#161210]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-3">
            <MapPin className="w-6 h-6 text-[#C8231D] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3B2314]">
                Visit Yummy Bites in Dhanbad
              </h2>
              <p className="mt-1 text-sm font-medium text-[#3B2314]/85">
                {settings.location} · {settings.openingHours}
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="h-11 px-6 rounded-md bg-[#3B2314] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#161210] transition-colors whitespace-nowrap"
          >
            Contact &amp; Map
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
