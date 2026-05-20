import Link from "next/link";
import { Building2, Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold font-display text-white">
                Prop<span className="text-primary-400">Bazaar</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              India's trusted real estate marketplace. Buy, sell, or rent properties with verified listings, zero brokerage options, and expert guidance.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary-400" /> +91 98765 43210</div>
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary-400" /> support@propbazaar.in</div>
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary-400" /> Mumbai, Maharashtra, India</div>
            </div>
            <div className="flex gap-3 mt-6">
              {[Facebook, Twitter, Instagram, Youtube, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Properties */}
          <div>
            <h4 className="text-white font-semibold mb-4">Properties</h4>
            <ul className="space-y-2 text-sm">
              {["Apartments for Sale", "Villas for Sale", "Plots & Land", "Commercial Spaces", "PG / Hostels", "Farmhouses", "New Projects", "RERA Verified"].map((item) => (
                <li key={item}><Link href="/properties" className="hover:text-primary-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-sm">
              {["Home Loans", "Legal Services", "Property Valuation", "Rent Agreement", "Interior Design", "Packers & Movers", "Property Insurance", "Vastu Consultation"].map((item) => (
                <li key={item}><Link href="/services" className="hover:text-primary-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              {["About Us", "Careers", "Press", "Blog", "Advertise", "Partner with Us", "Sitemap"].map((item) => (
                <li key={item}><Link href="#" className="hover:text-primary-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
            <h4 className="text-white font-semibold mt-6 mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              {["Privacy Policy", "Terms & Conditions", "Refund Policy", "Cookie Policy"].map((item) => (
                <li key={item}><Link href={`/legal/${item.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}`} className="hover:text-primary-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© 2024 PropBazaar Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              All systems operational
            </span>
            <span>RERA Compliant Platform</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
