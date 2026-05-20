"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, BedDouble, Bath, Maximize2, Eye, Star, Shield, Zap } from "lucide-react";
import { cn, formatPrice, formatArea, getListingTypeLabel, timeAgo } from "@/lib/utils";

interface PropertyCardProps {
  property: any; // supports both flat API shape and nested location shape
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
  className?: string;
}

export default function PropertyCard({ property, onFavorite, isFavorited = false, className }: PropertyCardProps) {
  const [imgError, setImgError] = useState(false);
  const [favorited, setFavorited] = useState(isFavorited);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorited(!favorited);
    onFavorite?.(property.id);
  };

  const listingBadgeColor = {
    sale: "bg-blue-600",
    rent: "bg-green-600",
    lease: "bg-purple-600",
  }[property.listingType] || "bg-gray-600";

  return (
    <Link href={`/properties/${property.id}`} className={cn("card block group overflow-hidden", className)}>
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gray-100">
        <Image
          src={imgError || !property.images[0] ? "/placeholder-property.jpg" : property.images[0]}
          alt={property.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImgError(true)}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Overlay badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={cn("text-white text-xs font-semibold px-2.5 py-1 rounded-lg", listingBadgeColor)}>
            {getListingTypeLabel(property.listingType)}
          </span>
          {property.isFeatured && (
            <span className="bg-accent-500 text-white text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1">
              <Zap className="w-3 h-3" /> Featured
            </span>
          )}
        </div>

        {/* Favorite button */}
        <button
          onClick={handleFavorite}
          aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
        >
          <Heart className={cn("w-4 h-4 transition-colors", favorited ? "fill-red-500 text-red-500" : "text-gray-500")} />
        </button>

        {/* Verified badge */}
        {property.isVerified && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm text-green-700 text-xs font-medium px-2 py-1 rounded-lg">
            <Shield className="w-3 h-3" /> Verified
          </div>
        )}

        {/* Views */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded-lg">
          <Eye className="w-3 h-3" /> {property.views}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Price */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-xl font-bold text-gray-900 font-display">
              {formatPrice(property.price)}
              {property.listingType === "rent" && <span className="text-sm font-normal text-gray-500">/mo</span>}
            </p>
            {property.priceNegotiable && (
              <span className="text-xs text-green-600 font-medium">Negotiable</span>
            )}
          </div>
          {property.reraNumber && (
            <span className="badge-blue text-xs">RERA</span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-800 text-sm leading-snug mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="line-clamp-1">
            {(property as any).locality || property.location?.locality},&nbsp;
            {(property as any).city || property.location?.city}
          </span>
        </div>

        {/* Specs */}
        <div className="flex items-center gap-3 text-xs text-gray-600 border-t border-gray-100 pt-3">
          {property.bedrooms !== undefined && (
            <span className="flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5 text-gray-400" /> {property.bedrooms} BHK
            </span>
          )}
          {property.bathrooms !== undefined && (
            <span className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-gray-400" /> {property.bathrooms}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5 text-gray-400" />
            {formatArea(property.area, property.areaUnit)}
          </span>
          <span className="ml-auto text-gray-400">{timeAgo(property.createdAt)}</span>
        </div>

        {/* Owner */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
          <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs font-semibold text-primary-700">
            {property.owner?.name?.[0] || "O"}
          </div>
          <span className="text-xs text-gray-500">{property.owner?.name || "Owner"}</span>
          {property.owner?.isVerified && <Shield className="w-3 h-3 text-green-500 ml-auto" />}
        </div>
      </div>
    </Link>
  );
}
