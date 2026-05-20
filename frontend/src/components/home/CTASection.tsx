import Link from "next/link";
import { ArrowRight, Building2, Users } from "lucide-react";

export default function CTASection() {
  return (
    <section className="py-20 bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* For Buyers */}
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <Users className="w-10 h-10 mb-4 text-blue-200" />
            <h3 className="text-2xl font-bold font-display mb-3">Looking to Buy or Rent?</h3>
            <p className="text-blue-100 mb-6 text-sm leading-relaxed">
              Browse 5 lakh+ verified properties. Get expert guidance, home loans, and legal support — all in one place.
            </p>
            <Link href="/properties" className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors">
              Start Searching <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* For Owners */}
          <div className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <Building2 className="w-10 h-10 mb-4 text-orange-200" />
            <h3 className="text-2xl font-bold font-display mb-3">Own a Property?</h3>
            <p className="text-orange-100 mb-6 text-sm leading-relaxed">
              List for free and reach millions of buyers. Get verified leads, manage inquiries, and close deals faster.
            </p>
            <Link href="/post-property" className="inline-flex items-center gap-2 bg-white text-orange-700 font-semibold px-6 py-3 rounded-xl hover:bg-orange-50 transition-colors">
              Post Property Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* App Download */}
        <div className="text-center mt-12">
          <p className="text-gray-400 text-sm mb-4">Download the PropBazaar App</p>
          <div className="flex items-center justify-center gap-4">
            <a href="#" className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-5 py-3 rounded-xl transition-colors border border-gray-700">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.42.07 2.4.83 3.23.83.84 0 2.4-.97 4.04-.83 1.38.12 2.63.7 3.36 1.8-3.07 1.84-2.57 5.9.37 7.08zm-3.27-13c-.06 2.1 1.9 3.8 3.9 3.6-.27-2.1-1.9-3.8-3.9-3.6z"/></svg>
              App Store
            </a>
            <a href="#" className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-5 py-3 rounded-xl transition-colors border border-gray-700">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M3.18 23.76c.3.17.64.24.99.2l12.5-12.5L13.5 8.3 3.18 23.76zm17.14-10.4L17.5 11.7l-3.5 3.5 3.5 3.5 2.82-1.66c.8-.47.8-1.61 0-2.08zM3 1.24c-.3.17-.5.5-.5.86v19.8c0 .36.2.69.5.86l.13.07 11.1-11.1v-.26L3.13 1.17 3 1.24zm9.5 10.5L3.5 2.7v18.6l9-9z"/></svg>
              Google Play
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
