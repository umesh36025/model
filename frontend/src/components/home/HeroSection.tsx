"use client";
import SearchBar from "@/components/search/SearchBar";
import { Shield, Star, TrendingUp } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700" />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-white/20">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          India's #1 Trusted Real Estate Platform
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white font-display leading-tight mb-4">
          Find Your Perfect
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">
            Dream Property
          </span>
        </h1>
        <p className="text-lg text-blue-100 mb-10 max-w-2xl mx-auto">
          Over 5 lakh verified properties across India. Buy, sell, or rent with zero brokerage options and expert guidance.
        </p>

        {/* Search */}
        <div className="animate-slide-up">
          <SearchBar />
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-white/80 text-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-400" />
            <span>RERA Verified Listings</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            <span>4.8/5 Rating (50K+ Reviews)</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-300" />
            <span>₹500 Cr+ Deals Closed</span>
          </div>
        </div>

        {/* Popular Searches */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <span className="text-white/60 text-sm">Popular:</span>
          {["2 BHK in Pune", "Flats in Mumbai", "Plots in Nagpur", "Office Space", "PG in Bangalore"].map((tag) => (
            <a
              key={tag}
              href={`/properties?q=${encodeURIComponent(tag)}`}
              className="text-sm bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-full border border-white/20 transition-colors"
            >
              {tag}
            </a>
          ))}
        </div>
      </div>

      {/* Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 80L1440 80L1440 40C1200 80 960 0 720 40C480 80 240 0 0 40L0 80Z" fill="#f9fafb" />
        </svg>
      </div>
    </section>
  );
}
