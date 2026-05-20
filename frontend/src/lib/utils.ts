import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
  if (price >= 1000) return `₹${(price / 1000).toFixed(1)}K`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export function formatArea(area: number, unit: string): string {
  return `${area.toLocaleString("en-IN")} ${unit}`;
}

export function calculateCommission(price: number, rate: number = 0.01): number {
  return Math.round(price * rate);
}

export function getPropertyTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    apartment: "Apartment",
    villa: "Villa",
    plot: "Plot/Land",
    commercial: "Commercial",
    pg: "PG/Hostel",
    farmhouse: "Farmhouse",
    warehouse: "Warehouse",
    office: "Office Space",
  };
  return labels[type] || type;
}

export function getListingTypeLabel(type: string): string {
  return type === "sale" ? "For Sale" : type === "rent" ? "For Rent" : "For Lease";
}

export function timeAgo(date: string): string {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  return `${Math.floor(seconds / 2592000)}mo ago`;
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");
}

export const AMENITIES = [
  "Parking", "Lift", "Security", "Power Backup", "Swimming Pool",
  "Gym", "Club House", "Garden", "Children Play Area", "CCTV",
  "Intercom", "Fire Safety", "Rainwater Harvesting", "Solar Power",
  "Wifi", "Gas Pipeline", "Servant Room", "Study Room", "Balcony",
  "Terrace", "Modular Kitchen", "Air Conditioning", "Gated Community",
];

export const CITIES = [
  "Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad",
  "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata",
  "Ahmedabad", "Surat", "Jaipur", "Lucknow", "Chandigarh",
];

export const SUBSCRIPTION_PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    duration: 30,
    maxListings: 1,
    featuredListings: 0,
    features: ["1 property listing", "Basic visibility", "Email support"],
  },
  {
    id: "basic",
    name: "Basic",
    price: 999,
    duration: 30,
    maxListings: 5,
    featuredListings: 1,
    features: ["5 property listings", "1 featured listing", "Priority support", "Analytics dashboard", "Verified badge"],
  },
  {
    id: "premium",
    name: "Premium",
    price: 4999,
    duration: 30,
    maxListings: 25,
    featuredListings: 5,
    features: ["25 property listings", "5 featured listings", "Top search ranking", "Dedicated support", "Lead management", "WhatsApp alerts"],
  },
  {
    id: "builder",
    name: "Builder",
    price: 9999,
    duration: 30,
    maxListings: -1,
    featuredListings: 20,
    features: ["Unlimited listings", "20 featured listings", "Homepage banner", "Builder profile page", "API access", "Custom branding"],
  },
];
