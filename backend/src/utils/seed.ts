import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@propbazaar.in" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@propbazaar.in",
      phone: "9000000001",
      password: adminPassword,
      role: "admin",
      isVerified: true,
      subscription: "builder",
    },
  });

  // Create owner users
  const ownerPassword = await bcrypt.hash("owner123", 12);
  const owners = await Promise.all([
    prisma.user.upsert({
      where: { email: "rahul@example.com" },
      update: {},
      create: { name: "Rahul Sharma", email: "rahul@example.com", phone: "9876543210", password: ownerPassword, role: "owner", isVerified: true, subscription: "premium" },
    }),
    prisma.user.upsert({
      where: { email: "priya@example.com" },
      update: {},
      create: { name: "Priya Patel", email: "priya@example.com", phone: "9876543211", password: ownerPassword, role: "owner", isVerified: true, subscription: "basic" },
    }),
    prisma.user.upsert({
      where: { email: "amit@example.com" },
      update: {},
      create: { name: "Amit Kumar", email: "amit@example.com", phone: "9876543212", password: ownerPassword, role: "broker", isVerified: true, subscription: "premium" },
    }),
  ]);

  // Create buyer
  const buyerPassword = await bcrypt.hash("buyer123", 12);
  const buyer = await prisma.user.upsert({
    where: { email: "buyer@example.com" },
    update: {},
    create: { name: "Sneha Joshi", email: "buyer@example.com", phone: "9876543213", password: buyerPassword, role: "buyer", isVerified: false, subscription: "free" },
  });

  // Sample property images (Unsplash)
  const propertyImages = [
    ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80", "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80"],
    ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"],
    ["https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80", "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80"],
    ["https://images.unsplash.com/photo-1522708323474-d9b8b4b4b4b4?w=800&q=80", "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80"],
    ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80", "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80"],
    ["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80", "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80"],
    ["https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80", "https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800&q=80"],
    ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80", "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80"],
  ];

  const propertiesData = [
    {
      title: "Luxurious 3 BHK Apartment in Baner",
      description: "Stunning 3 BHK apartment in the heart of Baner with panoramic city views. Features modular kitchen, premium flooring, and top-notch amenities. Walking distance to Balewadi High Street and IT parks. Perfect for families and professionals.",
      type: "apartment" as const, listingType: "sale" as const, status: "active" as const,
      price: 8500000, area: 1450, areaUnit: "sqft", bedrooms: 3, bathrooms: 2,
      furnishing: "semi-furnished", facing: "East", age: 2, reraNumber: "RERA/MH/2024/001",
      amenities: ["Parking", "Lift", "Security", "Power Backup", "Gym", "Swimming Pool", "Club House", "CCTV"],
      images: propertyImages[0],
      address: "Baner Road, Near Balewadi", city: "Pune", state: "Maharashtra", locality: "Baner", pincode: "411045",
      lat: 18.5590, lng: 73.7868, isFeatured: true, isVerified: true, commission: 0.01, views: 342,
      ownerId: owners[0].id,
    },
    {
      title: "Modern 4 BHK Villa with Private Pool",
      description: "Exquisite 4 BHK villa in Koregaon Park with a private swimming pool, landscaped garden, and premium interiors. Fully furnished with imported furniture. Ideal for luxury living with 24/7 security and concierge service.",
      type: "villa" as const, listingType: "sale" as const, status: "active" as const,
      price: 25000000, area: 3800, areaUnit: "sqft", bedrooms: 4, bathrooms: 4,
      furnishing: "fully-furnished", facing: "North", age: 1,
      amenities: ["Parking", "Security", "Swimming Pool", "Garden", "CCTV", "Intercom", "Gym", "Club House"],
      images: propertyImages[1],
      address: "Lane 5, Koregaon Park", city: "Pune", state: "Maharashtra", locality: "Koregaon Park", pincode: "411001",
      lat: 18.5362, lng: 73.8938, isFeatured: true, isVerified: true, commission: 0.01, views: 521,
      ownerId: owners[1].id,
    },
    {
      title: "Prime Commercial Office Space in Viman Nagar",
      description: "Ready-to-move commercial office space in Viman Nagar IT hub. Fully air-conditioned with modern infrastructure, high-speed internet, and ample parking. Ideal for IT companies, startups, and corporate offices.",
      type: "office" as const, listingType: "lease" as const, status: "active" as const,
      price: 150000, area: 2200, areaUnit: "sqft",
      furnishing: "fully-furnished", age: 3,
      amenities: ["Parking", "Lift", "Security", "Power Backup", "CCTV", "Wifi", "Air Conditioning", "Fire Safety"],
      images: propertyImages[2],
      address: "Viman Nagar Road", city: "Pune", state: "Maharashtra", locality: "Viman Nagar", pincode: "411014",
      lat: 18.5679, lng: 73.9143, isFeatured: true, isVerified: true, commission: 0.05, views: 189,
      ownerId: owners[2].id,
    },
    {
      title: "Spacious 2 BHK Flat for Rent in Wakad",
      description: "Well-maintained 2 BHK apartment available for rent in Wakad. Close to Hinjewadi IT Park, schools, and hospitals. Semi-furnished with wardrobes, AC, and modular kitchen. Ideal for IT professionals.",
      type: "apartment" as const, listingType: "rent" as const, status: "active" as const,
      price: 22000, area: 980, areaUnit: "sqft", bedrooms: 2, bathrooms: 2,
      furnishing: "semi-furnished", facing: "West", age: 4,
      amenities: ["Parking", "Lift", "Security", "Power Backup", "CCTV"],
      images: propertyImages[3],
      address: "Wakad Road, Near Dmart", city: "Pune", state: "Maharashtra", locality: "Wakad", pincode: "411057",
      lat: 18.5975, lng: 73.7618, isFeatured: false, isVerified: true, commission: 0.10, views: 267,
      ownerId: owners[0].id,
    },
    {
      title: "Independent 4 BHK Bungalow in Aundh",
      description: "Spacious independent bungalow in prime Aundh location. Ground + 1 floor with large garden, servant quarters, and 3-car parking. Close to DP Road, schools, and hospitals. Excellent investment opportunity.",
      type: "villa" as const, listingType: "sale" as const, status: "active" as const,
      price: 18000000, area: 3200, areaUnit: "sqft", bedrooms: 4, bathrooms: 3,
      furnishing: "unfurnished", facing: "South", age: 8,
      amenities: ["Parking", "Garden", "Security", "Servant Room", "Terrace"],
      images: propertyImages[4],
      address: "DP Road, Aundh", city: "Pune", state: "Maharashtra", locality: "Aundh", pincode: "411007",
      lat: 18.5590, lng: 73.8080, isFeatured: false, isVerified: true, commission: 0.01, views: 198,
      ownerId: owners[1].id,
    },
    {
      title: "Studio Apartment for Rent in Hinjewadi",
      description: "Compact and fully furnished studio apartment near Hinjewadi Phase 1. Perfect for single professionals. Includes all utilities, high-speed WiFi, and housekeeping. Walking distance to IT companies.",
      type: "apartment" as const, listingType: "rent" as const, status: "active" as const,
      price: 15000, area: 450, areaUnit: "sqft", bedrooms: 1, bathrooms: 1,
      furnishing: "fully-furnished", facing: "East", age: 2,
      amenities: ["Parking", "Security", "Wifi", "Power Backup", "CCTV"],
      images: propertyImages[5],
      address: "Hinjewadi Phase 1", city: "Pune", state: "Maharashtra", locality: "Hinjewadi", pincode: "411057",
      lat: 18.5912, lng: 73.7389, isFeatured: false, isVerified: false, commission: 0.10, views: 445,
      ownerId: owners[2].id,
    },
    {
      title: "NA Plot for Sale in Wagholi",
      description: "Prime NA plot in fast-developing Wagholi area. Clear title, all documents ready. Excellent connectivity to Pune-Nagar highway. Ideal for residential construction or investment. RERA approved layout.",
      type: "plot" as const, listingType: "sale" as const, status: "active" as const,
      price: 3500000, area: 2400, areaUnit: "sqft",
      amenities: [],
      images: propertyImages[6],
      address: "Wagholi, Near Kesnand Road", city: "Pune", state: "Maharashtra", locality: "Wagholi", pincode: "412207",
      lat: 18.5697, lng: 74.0024, isFeatured: false, isVerified: true, commission: 0.01, views: 156,
      ownerId: owners[0].id,
    },
    {
      title: "Warehouse / Godown for Lease in Chakan",
      description: "Large industrial warehouse available for lease in Chakan MIDC. 30ft height, 3-phase power, loading dock, and 24/7 security. Ideal for manufacturing, logistics, and storage. Easy highway access.",
      type: "warehouse" as const, listingType: "lease" as const, status: "active" as const,
      price: 85000, area: 8000, areaUnit: "sqft",
      furnishing: "unfurnished", age: 5,
      amenities: ["Parking", "Security", "Power Backup", "Fire Safety"],
      images: propertyImages[7],
      address: "Chakan MIDC Phase 2", city: "Pune", state: "Maharashtra", locality: "Chakan", pincode: "410501",
      lat: 18.7601, lng: 73.8636, isFeatured: false, isVerified: true, commission: 0.05, views: 89,
      ownerId: owners[2].id,
    },
    // Mumbai properties
    {
      title: "2 BHK Apartment in Andheri West",
      description: "Well-located 2 BHK in Andheri West, close to metro station and Western Express Highway. Building with gym, swimming pool, and 24/7 security. Ideal for families and working professionals.",
      type: "apartment" as const, listingType: "rent" as const, status: "active" as const,
      price: 55000, area: 850, areaUnit: "sqft", bedrooms: 2, bathrooms: 2,
      furnishing: "semi-furnished", facing: "North", age: 6,
      amenities: ["Parking", "Lift", "Security", "Gym", "Swimming Pool", "CCTV"],
      images: propertyImages[0],
      address: "Andheri West, Near Metro", city: "Mumbai", state: "Maharashtra", locality: "Andheri West", pincode: "400058",
      lat: 19.1362, lng: 72.8296, isFeatured: true, isVerified: true, commission: 0.10, views: 612,
      ownerId: owners[1].id,
    },
    {
      title: "3 BHK Flat for Sale in Powai",
      description: "Premium 3 BHK apartment in Powai with lake view. Modern amenities, excellent connectivity to BKC and Andheri. Gated community with clubhouse, gym, and children's play area.",
      type: "apartment" as const, listingType: "sale" as const, status: "active" as const,
      price: 22000000, area: 1350, areaUnit: "sqft", bedrooms: 3, bathrooms: 3,
      furnishing: "semi-furnished", facing: "West", age: 3, reraNumber: "RERA/MH/2024/045",
      amenities: ["Parking", "Lift", "Security", "Gym", "Club House", "Children Play Area", "CCTV", "Swimming Pool"],
      images: propertyImages[1],
      address: "Powai, Near Hiranandani", city: "Mumbai", state: "Maharashtra", locality: "Powai", pincode: "400076",
      lat: 19.1176, lng: 72.9060, isFeatured: true, isVerified: true, commission: 0.01, views: 789,
      ownerId: owners[0].id,
    },
  ];

  // Create properties
  for (const propData of propertiesData) {
    const existing = await prisma.property.findFirst({ where: { title: propData.title } });
    if (!existing) {
      await prisma.property.create({ data: propData });
    }
  }

  // Create some leads
  const properties = await prisma.property.findMany({ take: 3 });
  for (const prop of properties) {
    const existingLead = await prisma.lead.findFirst({ where: { propertyId: prop.id, buyerId: buyer.id } });
    if (!existingLead) {
      await prisma.lead.create({
        data: {
          propertyId: prop.id,
          buyerId: buyer.id,
          ownerId: prop.ownerId,
          message: "Hi, I'm interested in this property. Can we schedule a visit?",
          status: "new",
        },
      });
    }
  }

  // Create sample transactions
  const txExists = await prisma.transaction.findFirst({ where: { userId: owners[0].id } });
  if (!txExists) {
    await prisma.transaction.createMany({
      data: [
        { type: "subscription", amount: 4999, status: "completed", userId: owners[0].id, description: "Premium Plan - Monthly", razorpayPaymentId: "pay_demo_001" },
        { type: "featured", amount: 499, status: "completed", userId: owners[0].id, description: "Featured listing - 7 days", razorpayPaymentId: "pay_demo_002" },
        { type: "commission", amount: 2200, status: "completed", userId: owners[0].id, description: "Commission - Rental deal", razorpayPaymentId: "pay_demo_003" },
        { type: "subscription", amount: 999, status: "completed", userId: owners[1].id, description: "Basic Plan - Monthly", razorpayPaymentId: "pay_demo_004" },
        { type: "service", amount: 499, status: "completed", userId: buyer.id, description: "Rent Agreement", razorpayPaymentId: "pay_demo_005" },
      ],
    });
  }

  console.log("✅ Seed complete!");
  console.log("\n📋 Demo Accounts:");
  console.log("  Admin:  admin@propbazaar.in  / admin123");
  console.log("  Owner:  rahul@example.com    / owner123");
  console.log("  Owner:  priya@example.com    / owner123");
  console.log("  Broker: amit@example.com     / owner123");
  console.log("  Buyer:  buyer@example.com    / buyer123");
  console.log("\n🏠 Created 10 sample properties across Pune & Mumbai");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
