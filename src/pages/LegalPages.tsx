import { EditPageButton } from '../components/EditPageButton';
import { useStore } from '../context/StoreContext';

export function PrivacyPolicyPage() {
  const { settings, pages } = useStore();
  const cms = pages.privacy;

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold">{cms.heading}</h1>
            <p className="mt-2 text-sm text-[#DDD5CE]">{cms.subheading || settings.location}</p>
          </div>
          <EditPageButton pageKey="privacy" />
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-[15px] leading-relaxed text-[#61544B]">
        <section>
          <p>{cms.body}</p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">1. Information We Collect</h2>
          <p>
            When you place an order, submit a contact inquiry, or leave a customer review on {settings.restaurantName}, we collect only the details you provide—such as your name, phone number, optional email address, and delivery address (when selecting Home Delivery).
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">2. How We Use Your Information</h2>
          <p>
            We use your information strictly to prepare and fulfill food orders, respond to party or general inquiries, and improve service quality at our City Center, Dhanbad outlet. We do not sell customer data to third parties.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">3. Session &amp; Data Security</h2>
          <p>
            Your shopping cart items are stored locally in your browser so your selections stay ready between visits. Admin dashboard sessions use server-verified tokens held only in memory, and passwords are stored as salted cryptographic hashes.
          </p>
        </section>
      </article>
    </div>
  );
}

export function TermsPage() {
  const { settings, pages } = useStore();
  const cms = pages.terms;

  return (
    <div>
      <section className="bg-[#3B2314] text-white py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold">{cms.heading}</h1>
            <p className="mt-2 text-sm text-[#DDD5CE]">{cms.subheading || settings.location}</p>
          </div>
          <EditPageButton pageKey="terms" />
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-[15px] leading-relaxed text-[#61544B]">
        <section>
          <p>{cms.body}</p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">1. Menu &amp; Pricing</h2>
          <p>
            All menu items and combo deals are listed in Indian Rupees (₹). Final totals, GST, and applicable delivery charges are recalculated and verified by our server at checkout. Availability and prices may change without prior notice.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">2. Order Confirmation</h2>
          <p>
            Orders are considered accepted only after successful server confirmation returns an Order Number (#YB-XXXX). Payment collection occurs at pickup, dine-in counter, or upon delivery unless an online payment gateway is activated.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#3B2314] mb-2">3. Allergens &amp; Cancellations</h2>
          <p>
            All dishes are prepared fresh in a shared commercial fast-food kitchen. Please mention any dietary restrictions before ordering and inform us promptly if you need to modify an order before preparation begins.
          </p>
        </section>
      </article>
    </div>
  );
}
