import { Search, FileCheck, Handshake, Key } from "lucide-react";

const steps = [
  { icon: Search, step: "01", title: "Search Properties", desc: "Browse thousands of verified listings. Filter by location, budget, type, and more.", color: "bg-blue-500" },
  { icon: FileCheck, step: "02", title: "Verify & Shortlist", desc: "Check RERA registration, owner documents, and property details. Save your favorites.", color: "bg-purple-500" },
  { icon: Handshake, step: "03", title: "Connect & Negotiate", desc: "Chat directly with owners or brokers. Schedule site visits and negotiate the best deal.", color: "bg-orange-500" },
  { icon: Key, step: "04", title: "Close the Deal", desc: "Complete documentation, registration, and payment securely through our platform.", color: "bg-green-500" },
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="section-title">How PropBazaar Works</h2>
          <p className="section-subtitle">Simple, transparent, and secure — from search to keys</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-blue-200 via-purple-200 to-green-200" />

          {steps.map(({ icon: Icon, step, title, desc, color }) => (
            <div key={step} className="relative text-center group">
              <div className={`w-20 h-20 ${color} rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300 relative z-10`}>
                <Icon className="w-9 h-9 text-white" />
                <span className="absolute -top-2 -right-2 w-7 h-7 bg-white rounded-full border-2 border-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                  {step}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
