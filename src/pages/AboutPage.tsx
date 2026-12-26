import { Link } from 'react-router-dom';
import { ArrowRight, Flame, HeartHandshake, Leaf, ShieldCheck } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';

const STORY_IMG = '/src/assets/images/hero_yummy_bites_spread_1798303102580.jpg';
const PIZZA_IMG = '/src/assets/images/dish_woodfired_pizza_1798303102547.jpg';
const MOMOS_IMG = '/src/assets/images/dish_crispy_momos_1798303103949.jpg';

const VALUES = [
  { icon: Leaf, title: 'Fresh Ingredients', text: 'Crisp produce, fresh dairy, and balanced spice blends selected daily for honest flavour.' },
  { icon: ShieldCheck, title: 'Food Quality & Hygiene', text: 'Clean prep stations, careful temperature checks, and sealed takeaway packaging.' },
  { icon: Flame, title: 'Cooked to Order', text: 'From blistered pizzas to crunchy kurkure momos, dishes leave the kitchen piping hot.' },
  { icon: HeartHandshake, title: 'Made for Dhanbad', text: 'Value-packed pricing built for college friends, office breaks, and weekend family dinners.' },
];

export function AboutPage() {
  const { pages } = useStore();
  const cms = pages.about;

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-16 lg:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#F4B41A]">{cms.subheading}</p>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight">
                {cms.heading}
              </h1>
              <p className="mt-4 text-base text-[#DDD5CE] max-w-[58ch] leading-relaxed">
                {cms.body}
              </p>
            </div>
            <EditPageButton pageKey="about" />
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 lg:py-20 bg-white border-b border-[#E4DFD5]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#3B2314]">Our Story</h2>
            <p className="text-[15px] leading-relaxed text-[#61544B]">
              Born out of a simple love for crowd-pleasing fast food done properly, Yummy Bites started with a clear idea: serve generous portions of pizzas, burgers, momos, Indo-Chinese plates, and thick shakes that taste consistently fresh every time you visit.
            </p>
            <p className="text-[15px] leading-relaxed text-[#61544B]">
              Located in the lively City Center area of Dhanbad, our menu blends quick snackable bites with hearty sharing combos so everyone at the table finds something they love—without inflated café prices.
            </p>
            <div className="pt-2">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] transition-colors"
              >
                Explore Our Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E4DFD5]">
              <ResilientImage src={STORY_IMG} alt="Yummy Bites dining table spread" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 lg:py-20 bg-[#FAF9F6] border-b border-[#E4DFD5]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-lg border border-[#E4DFD5]">
            <p className="text-xs font-semibold text-[#C8231D]">Purpose</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#3B2314]">Our Mission</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#61544B]">
              To deliver consistently delicious, freshly cooked fast food with warm hospitality, clean kitchen standards, and honest pricing for every guest in Dhanbad.
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg border border-[#E4DFD5]">
            <p className="text-xs font-semibold text-[#EA6A10]">Direction</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#3B2314]">Our Vision</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#61544B]">
              To be City Center, Dhanbad&apos;s go-to neighbourhood fast-food destination where good food, good mood, and great company naturally come together.
            </p>
          </div>
        </div>
      </section>

      {/* Food Quality & Fresh Ingredients */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#E4DFD5]">
                <ResilientImage src={PIZZA_IMG} alt="Freshly baked tandoori paneer pizza" className="w-full h-full object-cover" />
              </div>
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#E4DFD5]">
                <ResilientImage src={MOMOS_IMG} alt="Kurkure and steamed momos platter" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-display text-3xl font-bold text-[#3B2314]">
                Food Quality &amp; Fresh Ingredients
              </h2>
              <p className="text-[15px] leading-relaxed text-[#61544B]">
                Great fast food starts long before it hits the fryer or oven. We rely on crisp daily vegetables, quality paneer and dairy, house-whisked dips and fiery chutneys, and freshly toasted breads and buns.
              </p>
            </div>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B2314] mb-8">
            Why Choose Yummy Bites?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="pt-5 border-t-2 border-[#F4B41A]">
                  <Icon className="w-6 h-6 text-[#C8231D]" />
                  <h3 className="mt-3 font-display text-lg font-bold text-[#3B2314]">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#61544B]">{v.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
