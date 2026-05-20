import { Router } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

const SERVICES = [
  { id: "home-loan", name: "Home Loan", description: "Get best rates from top banks", price: 0, category: "finance" },
  { id: "rent-agreement", name: "Rent Agreement", description: "Legally valid rent agreement in 24 hours", price: 499, category: "legal" },
  { id: "property-verification", name: "Property Verification", description: "Complete document verification", price: 1999, category: "legal" },
  { id: "registration", name: "Registration Support", description: "Property registration assistance", price: 4999, category: "legal" },
  { id: "valuation", name: "Property Valuation", description: "Accurate market value report", price: 999, category: "finance" },
  { id: "interior-design", name: "Interior Design", description: "Transform your space", price: 0, category: "home" },
  { id: "packers-movers", name: "Packers & Movers", description: "Safe and affordable relocation", price: 0, category: "home" },
  { id: "insurance", name: "Property Insurance", description: "Comprehensive property protection", price: 0, category: "finance" },
];

const LOAN_PARTNERS = [
  { id: "hdfc", name: "HDFC Bank", logo: "/logos/hdfc.png", rate: "8.40%", maxAmount: "10 Cr", tenure: "30 years", processingFee: "0.5%" },
  { id: "icici", name: "ICICI Bank", logo: "/logos/icici.png", rate: "8.50%", maxAmount: "5 Cr", tenure: "30 years", processingFee: "0.5%" },
  { id: "sbi", name: "SBI Home Loans", logo: "/logos/sbi.png", rate: "8.40%", maxAmount: "No limit", tenure: "30 years", processingFee: "0.35%" },
  { id: "axis", name: "Axis Bank", logo: "/logos/axis.png", rate: "8.75%", maxAmount: "5 Cr", tenure: "30 years", processingFee: "1%" },
  { id: "kotak", name: "Kotak Mahindra", logo: "/logos/kotak.png", rate: "8.65%", maxAmount: "5 Cr", tenure: "20 years", processingFee: "0.5%" },
];

// GET /api/services
router.get("/", (req, res) => {
  res.json({ success: true, data: SERVICES });
});

// GET /api/services/loan-partners
router.get("/loan-partners", (req, res) => {
  res.json({ success: true, data: LOAN_PARTNERS });
});

// POST /api/services/book
router.post("/book", authenticate, async (req: AuthRequest, res) => {
  try {
    const { serviceId, propertyId, notes } = req.body;
    const service = SERVICES.find((s) => s.id === serviceId);
    if (!service) return res.status(404).json({ success: false, message: "Service not found" });

    // Create transaction for paid services
    if (service.price > 0) {
      await prisma.transaction.create({
        data: {
          type: "service",
          amount: service.price,
          status: "pending",
          userId: req.user!.id,
          propertyId,
          description: `${service.name} booking`,
          metadata: { serviceId, notes },
        },
      });
    }

    res.json({ success: true, message: `${service.name} booking confirmed. Our team will contact you within 24 hours.` });
  } catch {
    res.status(500).json({ success: false, message: "Failed to book service" });
  }
});

// POST /api/services/loan-apply
router.post("/loan-apply", authenticate, async (req: AuthRequest, res) => {
  try {
    const { partnerId, propertyId, loanAmount, income } = req.body;
    const partner = LOAN_PARTNERS.find((p) => p.id === partnerId);
    if (!partner) return res.status(404).json({ success: false, message: "Loan partner not found" });

    // Create lead for loan partner (earn referral commission)
    await prisma.transaction.create({
      data: {
        type: "service",
        amount: 500, // Referral commission
        status: "pending",
        userId: req.user!.id,
        propertyId,
        description: `Home loan referral - ${partner.name}`,
        metadata: { partnerId, loanAmount, income },
      },
    });

    res.json({ success: true, message: `Loan application submitted to ${partner.name}. They will contact you within 2 business days.` });
  } catch {
    res.status(500).json({ success: false, message: "Failed to submit loan application" });
  }
});

export default router;
