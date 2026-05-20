import Link from "next/link";
import { Banknote, FileText, Paintbrush, Truck, Scale, Shield, Calculator, Phone } from "lucide-react";

const services = [
  { icon: Banknote, title: "Home Loans", desc: "Get best rates from HDFC, ICICI, SBI & more. Instant approval.", href: "/services/home-loans", color: "bg-green-50 text-green-600", badge: "Up to ₹5 Cr" },
  { icon: FileText, title: "Rent Agreement", desc: "Legally valid rent agreements drafted in 24 hours.", href: "/services/rent-agreement", color: "bg-blue-50 text-blue-600", badge: "₹499 onwards" },
  { icon: Scale, title: "Legal Services", desc: "Property verification, registration, stamp duty guidance.", href: "/services/legal", color: "bg-purple-50 text-purple-600", badge: "Expert Lawyers" },
  { icon: Calculator, title: "Property Valuation", desc: "Get accurate market value of any property instantly.", href: "/services/valuation", color: "bg-orange-50 text-orange-600", badge: "Free Report" },
  { icon: Paintbrush, title: "Interior Design", desc: "Transform your space with top interior designers.", href: "/services/interior", color: "bg-pink-50 text-pink-600", badge: "₹999/sqft" },
  { icon: Truck, title: "Packers & Movers", desc: "Verified movers for safe and affordable relocation.", href: "/services/movers", color: "bg-yellow-50 text-yellow-600", badge: "Best Rates" },
  { icon: Shield, title: "Property Insurance", desc: "Protect your property with comprehensive insurance.", href: "/services/insurance", color: "bg-indigo-50 text-indigo-600", badge: "From ₹2K/yr" },
  { icon: Phone, title: "Expert Consultation", desc: "Talk to our real estate experts for free guidance.", href: "/services/consultation", color: "bg-teal-50 text-teal-600", badge: "Free Call" },
];

export default function ServicesSection() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title">Value-Added Services</h2>
          <p className="section-subtitle">Everything you need for a smooth property journey</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map(({ icon: Icon, title, desc, href, color, badge }) => (
            <Link
              key={title}
              href={href}
              className="card p-5 group hover:border-primary-200 border border-transparent transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg">{badge}</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-1.5 group-hover:text-primary-600 transition-colors">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
