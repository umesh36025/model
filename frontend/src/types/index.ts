export type UserRole = "buyer" | "owner" | "broker" | "admin";
export type PropertyType = "apartment" | "villa" | "plot" | "commercial" | "pg" | "farmhouse" | "warehouse" | "office";
export type ListingType = "sale" | "rent" | "lease";
export type PropertyStatus = "pending" | "active" | "sold" | "rented" | "inactive";
export type SubscriptionPlan = "free" | "basic" | "premium" | "builder";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  isVerified: boolean;
  aadhaarVerified: boolean;
  panVerified: boolean;
  subscription: SubscriptionPlan;
  subscriptionExpiry?: string;
  createdAt: string;
}

export interface Location {
  address: string;
  city: string;
  state: string;
  pincode: string;
  locality: string;
  lat: number;
  lng: number;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  listingType: ListingType;
  status: PropertyStatus;
  price: number;
  priceNegotiable: boolean;
  area: number;
  areaUnit: "sqft" | "sqmt" | "acre" | "bigha";
  bedrooms?: number;
  bathrooms?: number;
  floors?: number;
  totalFloors?: number;
  furnishing?: "unfurnished" | "semi-furnished" | "fully-furnished";
  facing?: string;
  age?: number;
  amenities: string[];
  images: string[];
  videos?: string[];
  location: Location;
  owner: User;
  ownerId: string;
  isFeatured: boolean;
  isVerified: boolean;
  reraNumber?: string;
  views: number;
  leads: number;
  createdAt: string;
  updatedAt: string;
  availableFrom?: string;
  commission: number;
}

export interface Lead {
  id: string;
  propertyId: string;
  property: Property;
  buyerId: string;
  buyer: User;
  ownerId: string;
  message: string;
  status: "new" | "contacted" | "visited" | "negotiating" | "closed" | "lost";
  visitDate?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: "commission" | "subscription" | "featured" | "lead" | "service";
  amount: number;
  status: "pending" | "completed" | "failed" | "refunded";
  propertyId?: string;
  userId: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  description: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  propertyId?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface SearchFilters {
  query?: string;
  city?: string;
  locality?: string;
  type?: PropertyType;
  listingType?: ListingType;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
  furnishing?: string;
  amenities?: string[];
  sortBy?: "price_asc" | "price_desc" | "newest" | "popular";
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SubscriptionPlanDetails {
  id: SubscriptionPlan;
  name: string;
  price: number;
  duration: number;
  features: string[];
  maxListings: number;
  featuredListings: number;
}

export interface Analytics {
  totalProperties: number;
  totalUsers: number;
  totalLeads: number;
  totalRevenue: number;
  monthlyRevenue: { month: string; revenue: number }[];
  propertyByType: { type: string; count: number }[];
  leadsByStatus: { status: string; count: number }[];
  topCities: { city: string; count: number }[];
}
