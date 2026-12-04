import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";

const COMPANY = "A2Z Trading LLC";
const PHONE_DISPLAY = "+971 55 862 9343";
const PHONE_TEL = "+971558629343";
const EMAIL = "info@a2ztradinguae.shop";
const WEBSITE = "https://a2ztradinguae.com"; // Confirm the live domain before publishing
const ADDRESS_LINES = [
  "Sharjah Media City (Shams)",
  "Entry - E88",
  "Sharjah, United Arab Emirates",
];

const facts = [
  { value: "Sharjah", label: "Free Zone Licensed" },
  { value: "LLC", label: "Limited Liability Company" },
  { value: "2024", label: "Licensed Since" },
  { value: "Wholesale", label: "Core Business" },
];

const activities = [
  {
    title: "Food & Beverages",
    items: "Fruits & vegetables, dairy, eggs, meat, fish, bakery, beverages, coffee & tea",
  },
  {
    title: "Household Goods",
    items: "Furniture, appliances, cutlery, china & glassware, woodenware, lighting",
  },
  {
    title: "Electronics",
    items: "Consumer electronics, audio & video equipment, video game consoles",
  },
  {
    title: "Health & Beauty",
    items: "Pharmaceutical & medical goods, perfumery, cosmetics, personal care",
  },
  {
    title: "Machinery & Equipment",
    items: "Machine tools, electrical materials, measuring instruments, industrial equipment",
  },
  {
    title: "Office & Stationery",
    items: "Office machinery & furniture, stationery, books, magazines & newspapers",
  },
  {
    title: "Retail Channels",
    items: "Mail order, internet sales, and direct sale via television and radio",
  },
  {
    title: "Lifestyle & Gifts",
    items: "Leather goods, travel accessories, sports goods, toys, gifts",
  },
];

const process = [
  {
    number: "01",
    title: "Source",
    text: "We identify and work with reliable suppliers for each product category.",
  },
  {
    number: "02",
    title: "Handle",
    text: "Goods are received, checked and organised for wholesale supply.",
  },
  {
    number: "03",
    title: "Supply",
    text: "We deliver to trade buyers and customers across the UAE.",
  },
];

export default function AboutUs() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Helmet>
        <title>About Us | {COMPANY} - Wholesale Trading in Sharjah, UAE</title>
        <meta
          name="description"
          content="A2Z Trading LLC is a Sharjah-licensed wholesale trading company based in Sharjah Media City (Shams), UAE. Food, household goods, electronics, machinery and more."
        />
        <link rel="canonical" href={`${WEBSITE}/about`} />
      </Helmet>

      <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#0b2a3c] text-white">
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#0aa5be]/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#0aa5be]/10 blur-3xl" />

          <div
            className={`relative mx-auto max-w-6xl px-6 py-24 md:py-32 transition-all duration-700 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <p className="mb-6 inline-flex items-center gap-2 rounded-md border border-[#0aa5be]/40 bg-[#0aa5be]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#7fe3f2]">
              About {COMPANY}
            </p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
              Wholesale trading you can
              <span className="text-[#38cfe6]"> rely on</span>, from Sharjah to the UAE.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
              {COMPANY} is a licensed trading company operating from Sharjah Media City (Shams).
              We supply a wide range of products to businesses and customers across the United Arab Emirates.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href="#contact"
                className="inline-block rounded-lg bg-[#0aa5be] px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-[#0889a0]"
              >
                Contact Us
              </a>
              <a
                href="#activities"
                className="inline-block rounded-lg border border-white/30 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-white/10"
              >
                Our Activities
              </a>
            </div>
          </div>
        </section>

        {/* Facts strip */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-slate-200 md:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-white px-6 py-8">
                <p className="text-2xl font-extrabold text-[#0889a0] md:text-3xl">{f.value}</p>
                <p className="mt-1 text-sm text-slate-500">{f.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Company overview */}
        <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <p className="text-sm font-bold uppercase tracking-widest text-[#0889a0]">Who We Are</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-snug text-slate-900 md:text-4xl">
              A licensed trading company with a clear focus.
            </h2>
            <div className="mt-6 space-y-4 leading-relaxed text-slate-600">
              <p>
                {COMPANY} is a Limited Liability Company registered in the Sharjah Free Zone Authority.
                Our business is wholesale trade across several product categories, supported by a
                license covering food and beverages, household goods, electronics, machinery and more.
              </p>
              <p>
                Our base is in Sharjah Media City (Shams), a well-connected location that helps us
                serve customers throughout the UAE.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Company Details</p>
              <dl className="mt-6 space-y-5">
                <div>
                  <dt className="text-xs text-slate-400">Company Name</dt>
                  <dd className="font-semibold text-slate-800">{COMPANY}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Formation Type</dt>
                  <dd className="font-semibold text-slate-800">Limited Liability Company</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Jurisdiction</dt>
                  <dd className="font-semibold text-slate-800">Sharjah Free Zone Authority (Shams)</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Business Type</dt>
                  <dd className="font-semibold text-slate-800">Wholesale Trading</dd>
                </div>
              </dl>
            </div>
          </aside>
        </section>

        {/* Activities */}
        <section id="activities" className="bg-white py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-widest text-[#0889a0]">Our Activities</p>
              <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
                What we trade in
              </h2>
            </div>

            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((a) => (
                <div key={a.title} className="bg-white p-6 transition-colors hover:bg-slate-50">
                  <div className="mb-4 h-1 w-10 rounded bg-[#0aa5be]" />
                  <h3 className="font-bold text-slate-900">{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{a.items}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#0889a0]">How We Work</p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              From supplier to customer
            </h2>
          </div>

          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {process.map((step) => (
              <li key={step.number} className="relative border-t-2 border-[#0aa5be] pt-6">
                <span className="text-sm font-bold text-[#0889a0]">{step.number}</span>
                <h3 className="mt-2 text-xl font-bold text-slate-900">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Contact */}
        <section id="contact" className="bg-[#0b2a3c] py-20 text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#7fe3f2]">Contact</p>
              <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Get in touch</h2>
              <p className="mt-4 max-w-md leading-relaxed text-slate-300">
                For orders, supply enquiries or business partnerships, reach out using the details below.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">Phone</p>
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="mt-1 block text-xl font-semibold hover:text-[#7fe3f2]"
                >
                  {PHONE_DISPLAY}
                </a>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">Email</p>
                <a
                  href={`mailto:${EMAIL}`}
                  className="mt-1 block break-all text-xl font-semibold hover:text-[#7fe3f2]"
                >
                  {EMAIL}
                </a>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">Address</p>
                <address className="mt-1 not-italic text-lg leading-relaxed">
                  {ADDRESS_LINES.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}