import { useState, type FormEvent } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EditPageButton } from '../components/EditPageButton';
import { useStore } from '../context/StoreContext';

export function ContactPage() {
  const { settings, pages } = useStore();
  const cms = pages.contact;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    settings.mapsQuery || 'City Center, Dhanbad, Jharkhand, India',
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const whatsappHref = settings.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
        'Hello Yummy Bites! I have an inquiry regarding your menu / order.',
      )}`
    : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim() || phone.replace(/\D/g, '').length < 10 || !message.trim()) {
      setFeedback({
        type: 'err',
        text: 'Please enter your name, a valid 10-digit phone number, and your message.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');

      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      setFeedback({
        type: 'ok',
        text: 'Thank you! Your inquiry has been saved and is now visible to the Yummy Bites team.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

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
          <EditPageButton pageKey="contact" />
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#3B2314]">
                {settings.restaurantName}
              </h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-[#C8231D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2314]">Location</p>
                  <p className="text-[#61544B]">{settings.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="w-5 h-5 text-[#C8231D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2314]">Phone Number</p>
                  <p className="text-[#61544B]">
                    {settings.phonePlaceholder || 'Official contact number — update via Admin Settings'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="w-5 h-5 text-[#C8231D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2314]">Email Address</p>
                  <p className="text-[#61544B]">
                    {settings.emailPlaceholder || 'Official email address — update via Admin Settings'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Clock className="w-5 h-5 text-[#C8231D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2314]">Opening Hours</p>
                  <p className="text-[#61544B]">{settings.openingHours}</p>
                </div>
              </div>

              <div className="pt-2">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-md bg-[#1B6B3E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#145330] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                ) : (
                  <div className="p-3.5 rounded-md bg-[#FAF3DD] border border-[#F4B41A]/50 text-xs text-[#3B2314] flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-[#1B6B3E] shrink-0" />
                    <span>WhatsApp button activates once the official number is added in Admin Settings.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Embedded Google Map */}
            <div className="bg-white rounded-xl border border-[#E4DFD5] overflow-hidden">
              <div className="px-5 py-3 border-b border-[#E4DFD5] text-xs font-semibold text-[#3B2314]">
                Google Map · {settings.location}
              </div>
              <div className="aspect-[16/10] w-full bg-[#F2EFE9]">
                <iframe
                  title="Yummy Bites location map — City Center, Dhanbad"
                  src={mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E4DFD5] p-6 sm:p-8 h-fit">
            <h2 className="font-display text-2xl font-bold text-[#3B2314]">Send us a message</h2>
            <p className="mt-1.5 text-sm text-[#61544B]">
              Questions about party orders, combos, or availability? Leave your message below.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Phone number
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-email" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Email (optional)
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                  />
                </div>
                <div>
                  <label htmlFor="c-subject" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Subject
                  </label>
                  <select
                    id="c-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-11 px-3 rounded-md border border-[#E4DFD5] text-sm bg-white focus:outline-none focus:border-[#3B2314]"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Party / Group Order">Party / Group Order</option>
                    <option value="Feedback">Feedback</option>
                    <option value="Catering Request">Catering Request</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="c-message" className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                  Message
                </label>
                <textarea
                  id="c-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full p-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314] resize-none"
                />
              </div>

              {feedback && (
                <p
                  role="alert"
                  className={`text-xs font-medium ${
                    feedback.type === 'ok' ? 'text-[#1B6B3E]' : 'text-[#C8231D]'
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-7 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
