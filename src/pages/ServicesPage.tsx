import { Link } from 'react-router-dom';
import { ArrowRight, Bike, ShoppingBag, Smartphone, Users, Utensils } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { useStore } from '../context/StoreContext';

export function ServicesPage() {
  const { settings, pages } = useStore();
  const cms = pages.services;

  const services = [
    {
      icon: Utensils,
      title: 'Dine-in',
      available: true,
      description:
        'Relax and enjoy piping-hot pizzas, burgers, momos, noodles, and thick cold coffee right at our City Center, Dhanbad café seating.',
      cta: 'Explore Menu',
      to: '/menu',
    },
    {
      icon: ShoppingBag,
      title: 'Takeaway',
      available: true,
      description:
        'In a rush? Order ahead or drop by the counter for freshly packed, tamper-safe takeaway boxes ready for home or office.',
      cta: 'Order Takeaway',
      to: '/menu',
    },
    {
      icon: Smartphone,
      title: 'Online Ordering',
      available: true,
      description:
        'Browse our live menu with unique food photos and transparent ₹ prices, build your cart, and send orders directly to our kitchen system.',
      cta: 'Start Order',
      to: '/menu',
    },
    {
      icon: Bike,
      title: 'Home Delivery',
      available: settings.deliveryAvailable,
      description: settings.deliveryAvailable
        ? `Available for eligible nearby Dhanbad addresses. Standard delivery fee ₹${settings.deliveryFee} (free above ₹${settings.freeDeliveryThreshold}).`
        : 'Home delivery is currently paused. Please choose Dine-in or Takeaway when placing your order.',
      cta: settings.deliveryAvailable ? 'Order Delivery' : 'Contact Us',
      to: settings.deliveryAvailable ? '/menu' : '/contact',
    },
    {
      icon: Users,
      title: 'Party & Group Orders',
      available: true,
      description:
        'Planning a birthday treat, college get-together, or office snack box in Dhanbad? Reach out for customized burger, pizza, and momos platters.',
      cta: 'Request Quote',
      to: '/contact',
    },
  ];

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
          <EditPageButton pageKey="services" />
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <article
                key={svc.title}
                className="bg-white rounded-xl p-7 border border-[#E4DFD5] flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#FAF3DD] flex items-center justify-center text-[#C8231D]">
                    <Icon className="w-6 h-6" />
                  </div>
                  <p className="mt-5 text-xs font-semibold text-[#61544B]">
                    <span className={svc.available ? 'text-[#1B6B3E]' : 'text-[#C8231D]'}>
                      {svc.available ? 'Available' : 'Currently Unavailable'}
                    </span>
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#3B2314]">
                    {svc.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#61544B]">{svc.description}</p>
                </div>

                <Link
                  to={svc.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8231D] hover:text-[#EA6A10] transition-colors"
                >
                  {svc.cta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
