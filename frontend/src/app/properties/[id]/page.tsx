"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { propertyAPI, leadAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import {
  MapPin, BedDouble, Bath, Maximize2, Calendar, Shield, Eye,
  Heart, Share2, Phone, MessageSquare, ChevronLeft, ChevronRight,
  CheckCircle, Zap, Star, Building2, Loader2, IndianRupee
} from "lucide-react";
import { formatPrice, formatArea, getListingTypeLabel, getPropertyTypeLabel, timeAgo, cn } from "@/lib/utils";
import toast from "react-hot-toast";
import Link from "next/link";

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [currentImg, setCurrentImg] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [favorited, setFavorited] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: () => propertyAPI.get(id).then((r) => r.data.data),
    enabled: !!id,
  });

  const property = data;

  const handleContact = async () => {
    if (!user) { toast.error("Please login to contact owner"); return; }
    if (!message.trim()) { toast.error("Please enter a message"); return; }
    setSending(true);
    try {
      await leadAPI.create({ propertyId: id, message, ownerId: property.ownerId });
      toast.success("Message sent! Owner will contact you soon.");
      setMessage("");
      setShowContact(false);
    } catch {
      toast.error("Failed to send message. Try again.");
    } finally {
      setSending(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: property?.title, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Building2 className="w-16 h-16 text-gray-300" />
        <h2 className="text-xl font-semibold text-gray-600">Property not found</h2>
        <Link href="/properties" className="btn-primary">Browse Properties</Link>
      </div>
    );
  }

  const images = property.images?.length > 0 ? property.images : ["/placeholder-property.jpg"];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Breadcrumb */}
          <nav className="text-sm text-gray-500 mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-primary-600">Home</Link>
            <span>/</span>
            <Link href="/properties" className="hover:text-primary-600">Properties</Link>
            <span>/</span>
            <span className="text-gray-900 line-clamp-1">{property.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Images + Details */}
            <div className="lg:col-span-2 space-y-5">
              {/* Image Gallery */}
              <div className="card overflow-hidden">
                <div className="relative h-72 sm:h-96 bg-gray-100">
                  <img
                    src={images[currentImg]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImg((c) => (c - 1 + images.length) % images.length)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setCurrentImg((c) => (c + 1) % images.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setCurrentImg(i)}
                            className={cn("w-2 h-2 rounded-full transition-colors", i === currentImg ? "bg-white" : "bg-white/50")}
                            aria-label={`Image ${i + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={cn("text-white text-xs font-semibold px-2.5 py-1 rounded-lg", property.listingType === "sale" ? "bg-blue-600" : "bg-green-600")}>
                      {getListingTypeLabel(property.listingType)}
                    </span>
                    {property.isFeatured && <span className="bg-accent-500 text-white text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1"><Zap className="w-3 h-3" /> Featured</span>}
                  </div>
                  <div className="absolute top-3 right-3 flex gap-2">
                    <button onClick={() => setFavorited(!favorited)} className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow" aria-label="Favorite">
                      <Heart className={cn("w-4 h-4", favorited ? "fill-red-500 text-red-500" : "text-gray-500")} />
                    </button>
                    <button onClick={handleShare} className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow" aria-label="Share">
                      <Share2 className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
                {/* Thumbnail strip */}
                {images.length > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto">
                    {images.map((img, i) => (
                      <button key={i} onClick={() => setCurrentImg(i)} className={cn("flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-colors", i === currentImg ? "border-primary-500" : "border-transparent")}>
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Property Info */}
              <div className="card p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 font-display">{property.title}</h1>
                    <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-1">
                      <MapPin className="w-4 h-4" />
                      {property.locality || property.location?.locality}, {property.city || property.location?.city}, {property.state || property.location?.state}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600 font-display">
                      {formatPrice(property.price)}
                      {property.listingType === "rent" && <span className="text-sm font-normal text-gray-500">/mo</span>}
                    </p>
                    {property.priceNegotiable && <span className="text-xs text-green-600 font-medium">Negotiable</span>}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-gray-100 my-4">
                  {property.bedrooms !== undefined && (
                    <div className="text-center">
                      <BedDouble className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                      <p className="font-semibold text-gray-900">{property.bedrooms} BHK</p>
                      <p className="text-xs text-gray-400">Bedrooms</p>
                    </div>
                  )}
                  {property.bathrooms !== undefined && (
                    <div className="text-center">
                      <Bath className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                      <p className="font-semibold text-gray-900">{property.bathrooms}</p>
                      <p className="text-xs text-gray-400">Bathrooms</p>
                    </div>
                  )}
                  <div className="text-center">
                    <Maximize2 className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                    <p className="font-semibold text-gray-900">{formatArea(property.area, property.areaUnit)}</p>
                    <p className="text-xs text-gray-400">Area</p>
                  </div>
                  <div className="text-center">
                    <Eye className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                    <p className="font-semibold text-gray-900">{property.views}</p>
                    <p className="text-xs text-gray-400">Views</p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    ["Type", getPropertyTypeLabel(property.type)],
                    ["Listing", getListingTypeLabel(property.listingType)],
                    property.furnishing && ["Furnishing", property.furnishing],
                    property.facing && ["Facing", property.facing],
                    property.age !== undefined && ["Age", `${property.age} years`],
                    property.totalFloors && ["Total Floors", property.totalFloors],
                    property.reraNumber && ["RERA No.", property.reraNumber],
                    property.availableFrom && ["Available From", new Date(property.availableFrom).toLocaleDateString("en-IN")],
                  ].filter(Boolean).map(([label, value]) => (
                    <div key={label as string} className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                      <p className="text-sm font-semibold text-gray-800 capitalize">{value}</p>
                    </div>
                  ))}
                </div>

                {/* Description */}
                <div className="mb-5">
                  <h3 className="font-bold text-gray-900 mb-2">About this Property</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{property.description}</p>
                </div>

                {/* Amenities */}
                {property.amenities?.length > 0 && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">Amenities</h3>
                    <div className="flex flex-wrap gap-2">
                      {property.amenities.map((a: string) => (
                        <span key={a} className="flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-3 py-1.5 rounded-lg">
                          <CheckCircle className="w-3.5 h-3.5" /> {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Commission Info */}
              <div className="card p-5 bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-100">
                <div className="flex items-center gap-3">
                  <IndianRupee className="w-8 h-8 text-primary-600" />
                  <div>
                    <p className="font-semibold text-gray-900">Platform Commission</p>
                    <p className="text-sm text-gray-600">
                      {property.listingType === "rent"
                        ? `₹${(property.price * 0.1).toLocaleString("en-IN")} (10% of first month rent)`
                        : `${formatPrice(property.price * 0.01)} – ${formatPrice(property.price * 0.02)} (1–2% of sale price)`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Contact Card */}
            <div className="space-y-4">
              {/* Owner Card */}
              <div className="card p-5 sticky top-24">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
                    {property.owner?.name?.[0] || "O"}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{property.owner?.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{property.owner?.role}</p>
                    {property.owner?.isVerified && (
                      <span className="badge-green text-xs mt-0.5">✓ Verified</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    Listed {timeAgo(property.createdAt)}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Eye className="w-4 h-4 text-gray-400" />
                    {property.views} views · {property.leads} inquiries
                  </div>
                  {property.isVerified && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Shield className="w-4 h-4" />
                      Property documents verified
                    </div>
                  )}
                </div>

                {showContact ? (
                  <div className="space-y-3">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Hi, I'm interested in this property. Please share more details..."
                      rows={4}
                      className="input text-sm resize-none"
                    />
                    <button onClick={handleContact} disabled={sending} className="btn-primary w-full flex items-center justify-center gap-2">
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                      {sending ? "Sending..." : "Send Message"}
                    </button>
                    <button onClick={() => setShowContact(false)} className="btn-secondary w-full text-sm">Cancel</button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button onClick={() => setShowContact(true)} className="btn-primary w-full flex items-center justify-center gap-2">
                      <MessageSquare className="w-4 h-4" /> Contact Owner
                    </button>
                    {user && (
                      <a href={`tel:${property.owner?.phone}`} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                        <Phone className="w-4 h-4" /> Call Owner
                      </a>
                    )}
                    {!user && (
                      <Link href="/auth/login" className="btn-secondary w-full text-center text-sm block">
                        Login to View Contact
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {/* Loan Calculator Teaser */}
              <div className="card p-5 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">
                <h4 className="font-bold text-gray-900 mb-2">EMI Calculator</h4>
                <p className="text-sm text-gray-600 mb-3">
                  For {formatPrice(property.price)} at 8.5% p.a. for 20 years:
                </p>
                <p className="text-2xl font-bold text-green-700">
                  ₹{Math.round(property.price * 0.0087).toLocaleString("en-IN")}/mo
                </p>
                <Link href="/services/home-loans" className="text-sm text-green-700 font-medium hover:underline mt-2 block">
                  Apply for Home Loan →
                </Link>
              </div>

              {/* Report */}
              <button className="text-xs text-gray-400 hover:text-red-500 transition-colors w-full text-center">
                🚩 Report this listing
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
