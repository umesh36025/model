import { Star, Quote } from "lucide-react";

const testimonials = [
  { name: "Rahul Sharma", role: "Property Buyer", city: "Pune", rating: 5, text: "Found my dream 3 BHK in Baner within 2 weeks. The verification process gave me complete confidence. Highly recommend PropBazaar!", avatar: "RS" },
  { name: "Priya Patel", role: "Property Owner", city: "Mumbai", rating: 5, text: "Listed my apartment and got 15 genuine leads in the first week. The premium plan is totally worth it. Rented out in 10 days!", avatar: "PP" },
  { name: "Amit Kumar", role: "Builder", city: "Nagpur", rating: 5, text: "The builder plan helped us sell 40+ units in our new project. The lead quality is excellent and the dashboard analytics are very useful.", avatar: "AK" },
  { name: "Sneha Joshi", role: "Tenant", city: "Bangalore", rating: 4, text: "Zero brokerage option saved me ₹40,000! The chat feature made it easy to negotiate directly with the owner. Great platform.", avatar: "SJ" },
  { name: "Vikram Singh", role: "Investor", city: "Delhi", rating: 5, text: "Used PropBazaar for 3 commercial property deals. The legal services and documentation support made everything seamless.", avatar: "VS" },
  { name: "Anita Desai", role: "NRI Buyer", city: "Hyderabad", rating: 5, text: "Bought a villa from abroad with complete peace of mind. Virtual tours and verified documents made the process smooth.", avatar: "AD" },
];

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-gradient-to-br from-primary-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title">What Our Users Say</h2>
          <p className="section-subtitle">Trusted by millions of property seekers and owners across India</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map(({ name, role, city, rating, text, avatar }) => (
            <div key={name} className="card p-6 relative">
              <Quote className="absolute top-4 right-4 w-8 h-8 text-primary-100" />
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">"{text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm">
                  {avatar}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{name}</p>
                  <p className="text-xs text-gray-400">{role} · {city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
