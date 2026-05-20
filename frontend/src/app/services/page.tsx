"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { serviceAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import {
  Banknote, FileText, Scale, Calculator, Paintbrush, Truck,
  Shield, Phone, ArrowRight, CheckCircle, Loader2, Star, X
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import { cn } from "@/lib/utils";

const SERVICE_ICONS: Record<string, any> = {
  "home-loan": Banknote, "rent-agreement": FileText, "property-verification": Scale,
  "registration": Scale, "valuation": Calculator, "interior-design": Paintbrush,
  "packers-movers": Truck, "insurance": Shield,
};

const LOAN_PARTNERS = [
  { id: "hdfc", name: "HDFC Bank", rate: "8.40% p.a.", maxAmount: "₹10 Cr", tenure: "30 years", color: "bg-red-50 border-red-100" },
  { id: "icici", name: "ICICI Bank", rate: "8.50% p.a.", maxAmount: "₹5 Cr", tenure: "30 years", color: "bg-orange-50 border-orange-100" },
  { id: "sbi", name: "SBI Home Loans", rate: "8.40% p.a.", maxAmount: "No limit", tenure: "30 years", color: "bg-blue-50 border-blue-100" },
  { id: "axis", name: "Axis Bank", rate: "8.75% p.a.", maxAmount: "₹5 Cr", tenure: "30 years", color: "bg-purple-50 border-purple-100" },
  { id: "kotak", name: "Kotak Mahindra", rate: "8.65% p.a.", maxAmount: "₹5 Cr", tenure: "20 years", color: "bg-green-50 border-green-100" },
];

export default function ServicesPage() {
  const { user } = useAuthStore();
  const [bookingService, setBookingService] = useState<any>(null);
  const [notes, setNotes] = useState("");

  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: () => serviceAPI.list().then((r) => r.data.data),
  });

  const bookMutation = useMutation({
    mutationFn: (serviceId: string) => serviceAPI.book({ serviceId, notes }),
    onSuccess: (_, serviceId) => {
      toast.success("Booking confirmed! Our team will contact you within 24 hours.");
      setBookingService(null);
      setNotes("");
    },
    onError: () => toast.error("Booking failed. Please try again."),
  });

  const loanMutation = useMutation({
    mutationFn: (partnerId: string) => serviceAPI.applyLoan({ partnerId, loanAmount: 5000000, income: 100000 }),
    onSuccess: () => toast.success("Loan application submitted! Bank will contact you within 2 business days."),
    onError: () => toast.error("Application failed. Please try again."),
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        {/* Hero */}
        <div className="bg-gradient-to-br from-primary-700 to-primary-900 text-white py-14 mb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold font-display mb-3">Property Services</h1>
            <p className="text-primary-200 text-lg max-w-2xl mx-auto">
              Everything you need for a smooth property journey — legal, financial, and home services
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Services Grid */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Our Services</h2>
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {(services || []).map((service: any) => {
                  const Icon = SERVICE_ICONS[service.id] || Phone;
                  return (
                    <div key={service.id} className="card p-5 group hover:border-primary-200 border border-transparent transition-all">
                      <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-primary-600" />
                      </div>
                      <h3 className="font-bold text-gray-900 mb-1">{service.name}</h3>
                      <p className="text-gray-500 text-sm mb-3">{service.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-primary-600">
                          {service.price === 0 ? "Free Consultation" : `₹${service.price.toLocaleString("en-IN")}`}
                        </span>
                        <button
                          onClick={() => user ? setBookingService(service) : toast.error("Please login to book")}
                          className="text-xs btn-primary py-1.5 px-3"
                        >
                          Book
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Home Loans */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Home Loan Partners</h2>
                <p className="text-gray-500 text-sm mt-1">Compare rates and apply instantly</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {LOAN_PARTNERS.map((partner) => (
                <div key={partner.id} className={cn("card p-5 border", partner.color)}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900">{partner.name}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-gray-500">4.5</span>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    {[["Interest Rate", partner.rate], ["Max Amount", partner.maxAmount], ["Max Tenure", partner.tenure]].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">{label}</span>
                        <span className="font-semibold text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => user ? loanMutation.mutate(partner.id) : toast.error("Please login to apply")}
                    disabled={loanMutation.isPending}
                    className="btn-primary w-full text-sm flex items-center justify-center gap-2"
                  >
                    {loanMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                    Apply Now
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Why choose us */}
          <section className="bg-white rounded-2xl p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">Why Use PropBazaar Services?</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                ["Verified Partners", "All service providers are background-checked"],
                ["Best Prices", "Negotiated rates, no hidden charges"],
                ["Fast Turnaround", "Most services completed within 24–48 hours"],
                ["End-to-End Support", "Dedicated support throughout the process"],
              ].map(([title, desc]) => (
                <div key={title} className="text-center">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-gray-900 text-sm">{title}</p>
                  <p className="text-gray-400 text-xs mt-1">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Booking Modal */}
      {bookingService && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Book {bookingService.name}</h3>
              <button onClick={() => setBookingService(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <p className="text-gray-500 text-sm mb-4">{bookingService.description}</p>
            {bookingService.price > 0 && (
              <div className="bg-primary-50 rounded-xl p-3 mb-4">
                <p className="text-primary-700 font-semibold">Service Fee: ₹{bookingService.price.toLocaleString("en-IN")}</p>
              </div>
            )}
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific requirements or notes..."
              rows={3}
              className="input resize-none mb-4 text-sm"
            />
            <div className="flex gap-3">
              <button onClick={() => setBookingService(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => bookMutation.mutate(bookingService.id)}
                disabled={bookMutation.isPending}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {bookMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
