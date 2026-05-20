"use client";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/property/PropertyCard";
import { propertyAPI } from "@/lib/api";
import { Building2, Loader2, Shield } from "lucide-react";

export default function NewProjectsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["new-projects"],
    queryFn: () => propertyAPI.list({ age: 0, sortBy: "newest", limit: 12 }).then((r) => r.data),
  });

  const properties = data?.data || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="bg-gradient-to-br from-primary-700 to-primary-900 text-white py-14 mb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-6 h-6 text-green-400" />
              <span className="text-green-300 text-sm font-medium">RERA Verified Projects</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-display mb-3">New Launch Projects</h1>
            <p className="text-primary-200 text-lg">Freshly launched properties from verified builders across India</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
          ) : !properties.length ? (
            <div className="text-center py-20">
              <Building2 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600">No new projects found</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property: any) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
