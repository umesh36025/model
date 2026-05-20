"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import PropertyCard from "@/components/property/PropertyCard";
import { propertyAPI } from "@/lib/api";
import { ArrowRight, Loader2 } from "lucide-react";

// Mock data shape matches the real API (flat fields, no nested location)
const MOCK_PROPERTIES: any[] = Array.from({ length: 6 }, (_, i) => ({
  id: `prop-${i + 1}`,
  title: ["Luxurious 3 BHK Apartment in Baner", "Modern Villa with Pool in Koregaon Park", "Prime Commercial Space in Viman Nagar", "Spacious 2 BHK in Wakad", "Independent House in Aundh", "Studio Apartment in Hinjewadi"][i],
  description: "Beautiful property with modern amenities",
  type: ["apartment", "villa", "commercial", "apartment", "villa", "apartment"][i],
  listingType: i % 3 === 0 ? "rent" : "sale",
  status: "active",
  price: [45000, 18500000, 8500000, 22000, 12000000, 18000][i],
  priceNegotiable: i % 2 === 0,
  area: [1200, 3500, 2000, 950, 2800, 650][i],
  areaUnit: "sqft",
  bedrooms: [3, 4, undefined, 2, 4, 1][i],
  bathrooms: [2, 4, undefined, 2, 3, 1][i],
  furnishing: ["fully-furnished", "semi-furnished", "unfurnished", "fully-furnished", "unfurnished", "fully-furnished"][i],
  amenities: ["Parking", "Lift", "Security", "Gym"],
  images: [`https://images.unsplash.com/photo-${["1560448204-e02f11c3d0e2", "1600596542815-ffad4c1539a9", "1497366216548-37526070297c", "1522708323474-d9b8b4b4b4b4", "1600585154340-be6161a56a0c", "1502672260266-1c1ef2d93688"][i]}?w=600&q=80`],
  // Flat location fields — same shape as the API response
  address: "123 Main Street",
  city: "Pune",
  state: "Maharashtra",
  pincode: "411045",
  locality: ["Baner", "Koregaon Park", "Viman Nagar", "Wakad", "Aundh", "Hinjewadi"][i],
  lat: 18.5204 + (i * 0.01),
  lng: 73.8567 + (i * 0.01),
  owner: { id: `owner-${i}`, name: ["Rahul Sharma", "Priya Patel", "Amit Kumar", "Sneha Joshi", "Vikram Singh", "Anita Desai"][i], email: "owner@example.com", phone: "9876543210", role: "owner", isVerified: i % 2 === 0, subscription: "premium", createdAt: "2024-01-01" },
  ownerId: `owner-${i}`,
  isFeatured: i < 3,
  isVerified: i % 2 === 0,
  reraNumber: i % 3 === 0 ? "RERA/MH/2024/001" : undefined,
  views: Math.floor(Math.random() * 500) + 50,
  leads: Math.floor(Math.random() * 20) + 2,
  commission: 0.01,
  createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  updatedAt: new Date().toISOString(),
}));

export default function FeaturedProperties() {
  const { data, isLoading } = useQuery({
    queryKey: ["featured-properties"],
    queryFn: () => propertyAPI.featured().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const properties: any[] = data?.data || MOCK_PROPERTIES;

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="section-title">Featured Properties</h2>
            <p className="section-subtitle">Handpicked premium listings across India</p>
          </div>
          <Link href="/properties?featured=true" className="hidden sm:flex items-center gap-1 text-primary-600 font-semibold hover:gap-2 transition-all text-sm">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.slice(0, 6).map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}

        <div className="text-center mt-8">
          <Link href="/properties" className="btn-secondary inline-flex items-center gap-2">
            Explore All Properties <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
