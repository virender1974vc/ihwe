const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const multer = require('multer');
const path = require("path");
const fs = require("fs");
const cookieParser = require("cookie-parser");
['uploads', 'uploads/marketing', 'temp', 'uploads/videos', 'uploads/exhibitor-testimonials'].forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created directory: ${dir}`);
  }
});
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
require("dotenv").config({ path: path.join(__dirname, ".env") });


const sidebarRoutes = require("./routes/sidebar");
const rolesRoutes = require("./routes/roles");
const departmentRoutes = require("./routes/departments");
const designationRoutes = require("./routes/designations");
const heroRoutes = require("./routes/hero");
const adminUsersRoutes = require("./routes/adminUsers");
const eventOverviewRoutes = require("./routes/eventOverviewRoutes");
const aboutOrganizerRoutes = require("./routes/aboutOrganizerRoutes");
const ourJourneyRoutes = require("./routes/ourJourneyRoutes");

const eventHighlightsRoutes = require("./routes/eventHighlights");
const aboutRoutes = require("./routes/about");
const chairmanMessageRoutes = require("./routes/chairmanMessage");
const hotelStayPartnerRoutes = require("./routes/hotelStayPartner");
const fabricationPartnerRoutes = require("./routes/fabricationPartner");
const travelPartnerRoutes = require("./routes/travelPartner");
const settingsRoutes = require("./routes/settings");
const downloadPdfRoutes = require("./routes/downloadPdf");
const marqueeRoutes = require("./routes/marquee");
const whoWeAreRoutes = require("./routes/whoWeAre");
const featuredServicesRoutes = require("./routes/featuredServices");
const healthcareSectorsRoutes = require("./routes/healthcareSectors");
const faqRoutes = require("./routes/faq");
const glimpseRoutes = require("./routes/glimpse");
const clientRoutes = require("./routes/client");
const parallaxRoutes = require("./routes/parallax");
const testimonialsRoutes = require("./routes/testimonials");
const countersRoutes = require("./routes/counters");
const blogsRoutes = require("./routes/blogs");
const globalPlatformRoutes = require("./routes/globalPlatform");
const visionMissionRoutes = require("./routes/visionMission");
const whyAttendRoutes = require("./routes/whyAttend");
const whoShouldAttendRoutes = require("./routes/whoShouldAttend");
const organizedByRoutes = require("./routes/organizedBy");
const whyExhibitRoutes = require("./routes/whyExhibit");
const stallVendorRoutes = require("./routes/stallVendor");
const exhibitorRoutes = require("./routes/exhibitor");
const advisoryRoutes = require("./routes/advisory");
const galleryRoutes = require("./routes/gallery");
const galleryCategoryRoutes = require('./routes/galleryCategory');
const contactEnquiryRoutes = require("./routes/contactEnquiry");
const sitemapRoutes = require("./routes/sitemap");
const socialMediaRoutes = require("./routes/socialMedia");
const travelAccommodationRoutes = require("./routes/travelAccommodationRoutes");
const exhibitorRegistrationRoutes = require('./routes/exhibitorRegistration');
const stallRoutes = require('./routes/stalls');
const eventRoutes = require('./routes/events');
const stallRateRoutes = require('./routes/stallRates');
const msmePmsSchemeRoutes = require('./routes/msmePmsSchemeRoutes');
const termsAndConditionsRoutes = require('./routes/termsAndConditions');
const sellerRegistrationRoutes = require('./routes/sellerRegistration');
const dashboardRoutes = require('./routes/dashboard');
const bankListRoutes = require("./routes/bankListRoutes");
const bankOptionRoutes = require("./routes/bankOptionRoutes");
const commonWhatsappRoutes = require("./routes/commonWhatsappRoutes");
const crmCityRoutes = require("./routes/crmCityRoutes");
const crmCountryRoutes = require("./routes/crmCountryRoutes");
const crmEventRoutes = require("./routes/crmEventRoutes");
const crmExhibatorReviewRoutes = require("./routes/crmExhibatorReviewRoutes");
const crmExhibitorCategoryRoutes = require("./routes/crmExhibitorCategoryRoutes");
const crmLoginLogRoutes = require("./routes/crmLoginLogRoutes");
const crmLpu2018Routes = require("./routes/crmLpu2018Routes");
const natureOfBusinessRoutes = require("./routes/natureOfBusinessRoutes");
const dataSourceRoutes = require("./routes/dataSourceRoutes");
const crmStateRoutes = require("./routes/crmStateRoutes");
const crmUserRoutes = require("./routes/crmUserRoutes");
const companyRoutes = require("./routes/companyRoutes");
const statusOptionRoutes = require("./routes/add_by_admin/statusOptionRoutes");
const exhibitionRoleRoutes = require("./routes/add_by_admin/exhibitionRoleRoutes");
const nextActionRoutes = require("./routes/add_by_admin/nextActionRoutes");
const whatsappMessageRoutes = require("./routes/add_by_admin/CRMwhatsappMessageRoutes");
const loginRoutes = require("./routes/loginRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const estimateRoutes = require("./routes/estimateRoutes");
const perInvoiceRoutes = require("./routes/perInvoiceRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const deliveryChallanRoutes = require("./routes/deliveryChallanRoutes");
const creditNoteRoutes = require("./routes/creditNoteRoutes");
const debitNoteRoutes = require("./routes/debitNoteRoutes");
const accountDebitNoteRoutes = require("./routes/accountDebitNoteRoutes");
const activityLogRoutes = require("./routes/activity/activityLogRoutes");
const exhibitorActivityLogRoutes = require("./routes/exhibitorActivityLogRoutes");
const corporateVisitorRoutes = require("./routes/visitor/corporateVisitorRoutes");
const internationalVisitorRoutes = require("./routes/visitor/internationalVisitorRoutes");
const generalVisitorRoutes = require("./routes/visitor/generalVisitorRoutes");
const freeHealthCampRoutes = require("./routes/visitor/freeHealthCampRoutes");
const visitorReviewRoutes = require("./routes/visitor/visitorReviewRoutes");
const groupVisitorRoutes = require("./routes/visitor/groupVisitorRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const serviceDetailRoutes = require("./routes/serviceDetail");
const bookingRoutes = require("./routes/bookingRoutes");
const contactRoutes = require("./routes/contactRoutes");
const vacancyRoutes = require("./routes/vacancyRoutes");
const careerRoutes = require("./routes/careerRoutes");
const facilityRoutes = require("./routes/facilityRoutes");
const leadRoutes = require("./routes/leadRoutes");
const supportedByRoutes = require("./routes/supportedBy");
const introductionRoutes = require("./routes/introduction");
const nationalExpoRoutes = require("./routes/nationalExpo");
const integratedFormatRoutes = require("./routes/integratedFormat");
const whyParticipateRoutes = require("./routes/whyParticipate");
const newTestimonialsRoutes = require("./routes/newTestimonials");
const visitorAuthRoutes = require("./routes/visitor/visitorAuthRoutes");
const annualTurnoverRoutes = require("./routes/add_by_admin/AnnualTurnoverRoutes");
const businessTypeRoutes = require("./routes/add_by_admin/BusinessType");
const leadTypeOfBusinessRoutes = require("./routes/add_by_admin/leadTypeOfBusinessRoutes");
const leadIndustryRoutes = require("./routes/add_by_admin/leadIndustryRoutes");
const accessoryCategoryRoutes = require("./routes/add_by_admin/accessoryCategoryRoutes");
const meetingPriorityLevelRoutes = require("./routes/add_by_admin/MeetingPriorityLevelRoutes");
const primaryProductInterestsRoutes = require("./routes/add_by_admin/primaryProductInterestsRoutes");
const stallAccessoryRoutes = require('./routes/stallAccessoryRoutes');
const secondaryProductRoutes = require("./routes/add_by_admin/SecondaryProductRoutes");
const unitRoutes = require("./routes/add_by_admin/UnitRoute");
const marketingToolkitRoutes = require("./routes/marketingToolkitRoutes");
const agendaRoutes = require("./routes/agendaRoutes");
const conferenceTestimonialsRoutes = require("./routes/conferenceTestimonials");
const exhibitorTestimonialsRoutes = require("./routes/exhibitorTestimonialsRoutes");
const sellerSubscriptionPlanRoutes = require("./routes/add_by_admin/SellerSubscriptionPlanRoutes");
const floatingVideoRoutes = require("./routes/floatingVideoRoutes");
const sponsorshipEnquiryRoutes = require("./routes/sponsorshipEnquiryRoutes");
const expoSupportEnquiryRoutes = require("./routes/expoSupportEnquiryRoutes");
const conferenceTrackRoutes = require("./routes/conferenceTrackRoutes");
const conferenceDayRoutes = require("./routes/conferenceDayRoutes");
const mediaRegistrationRoutes = require("./routes/mediaRegistration");
const documentRequirementRoutes = require("./routes/add_by_admin/documentRequirementRoutes");
const exhibitorHeroSliderRoutes = require("./routes/exhibitorHeroSliderRoutes");
const clientDocumentRoutes = require("./routes/clientDocumentRoutes");
const referralRoutes = require("./routes/referralRoutes");
const previousExhibitionRoutes = require("./routes/previousExhibitionRoutes");
const estimateTermsConfigRoutes = require("./routes/estimateTermsConfigRoutes");
const seedRoutes = require("./routes/seedRoutes");

const databaseReady = mongoose
  .connect(process.env.MONGO_URI_MAIN, {
    serverSelectionTimeoutMS: 15000,
  })
  .then(() => {
    console.log("✅ Connected to MAIN MongoDB (default connection)");
  });
global.secondaryDB = mongoose;
const { createApiRateLimiter } = require("./middleware/rateLimiter");
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
const PORT = process.env.PORT || 5000;
app.use('/api/payment/webhook', require('./routes/payment'));

// Middleware
const defaultOrigins = [
  "https://ihwe.in",
  "https://www.ihwe.in",
  "https://api.ihwe.in",
  "https://admin.ihwe.in",
  "https://bharatorganicexpo.com",
];
if (process.env.NODE_ENV !== "production") {
  defaultOrigins.push(
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:8080",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8080"
  );
}
const extraOrigins = String(process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...extraOrigins]));

const corsOriginValidator = (origin, callback) => {
  if (!origin) return callback(null, true);
  if (allowedOrigins.includes(origin)) return callback(null, true);
  console.warn(`⚠️ CORS blocked for origin: ${origin}`);
  return callback(new Error("Not allowed by CORS"));
};

const corsOptions = {
  origin: corsOriginValidator,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
    "ngrok-skip-browser-warning",
  ],
  optionsSuccessStatus: 204,
};

// MUST be before routes
app.use(cors(corsOptions));

app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));
app.use(cookieParser());
app.use("/api/", createApiRateLimiter({ windowMs: 60 * 1000, max: 200 }));
app.use("/uploads", (req, res, next) => {
  // Cache images in browser for 24 hours — drastically reduces server requests
  res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=3600');
  next();
}, express.static(path.join(__dirname, "uploads")));
app.use("/pass-template-images", express.static(path.join(__dirname, "utils", "images")));
app.use('/temp', express.static('temp', {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.pdf')) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline');
    }
  }
}));

// SEO file serving middleware
app.use("/sitemap.xml", sitemapRoutes);
app.use("/sitemap/xml", sitemapRoutes);
// Server-rendered OG/Twitter meta tags for link-preview crawlers (see routes/socialPreview.js)
app.use("/social-preview", require("./routes/socialPreview"));
app.use(async (req, res, next) => {
  try {
    const SeoFile = require("./models/SeoFile");
    const filename = req.path.substring(1);
    if (filename && !filename.includes("/")) {
      let seoFile = await SeoFile.findOne({ originalName: filename });

      // Fallback matching for common SEO files with custom names (e.g. "ihwe robots.txt")
      if (!seoFile) {
        if (filename === "robots.txt") {
          seoFile = await SeoFile.findOne({ originalName: /robots.*\.txt/i }) ||
            await SeoFile.findOne({ originalName: /robots/i });
        } else if (filename === "sitemap.xml") {
          seoFile = await SeoFile.findOne({ originalName: /sitemap.*\.xml/i }) ||
            await SeoFile.findOne({ originalName: /sitemap/i });
        }
      }

      if (seoFile) {
        const fs = require("fs");
        const filePath = path.join(
          __dirname,
          seoFile.path.startsWith("/")
            ? seoFile.path.substring(1)
            : seoFile.path,
        );
        if (fs.existsSync(filePath)) {
          return res.sendFile(filePath);
        }
      }
    }

    // Dynamic fallback for robots.txt when not uploaded yet
    if (req.path === "/robots.txt") {
      res.header("Content-Type", "text/plain");
      return res.send("User-agent: *\nAllow: /");
    }

    next();
  } catch (error) {
    next();
  }
});


app.get("/", (req, res) => {
  res.send("IHWE Backend is running...");
});

app.get("/api/whoami", (req, res) => {
  res.json({
    success: true,
    server: "IHWE-ROOT-BACKEND",
    message: "I am running from " + __dirname,
  });
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Correct server is running (IHWE/backend)",
  });
});


const authRoutes = require("./routes/auth");

app.use("/api", authRoutes);
app.use("/api/sidebar", sidebarRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/designations", designationRoutes);
app.use("/api/hero", heroRoutes);
app.use("/api/admin", adminUsersRoutes);
app.use("/api/event-highlights", eventHighlightsRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/chairman-message", chairmanMessageRoutes);
app.use("/api/hotel-stay-partner", hotelStayPartnerRoutes);
app.use("/api/fabrication-partner", fabricationPartnerRoutes);
app.use("/api/travel-partner", travelPartnerRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/payment-receipt-settings", require("./routes/paymentReceiptSettingsRoutes"));
app.use("/api/ai-verification-settings", require("./routes/aiVerificationSettingsRoutes"));
app.use("/api/download-pdf", downloadPdfRoutes);
app.use("/api/marquee", marqueeRoutes);
app.use("/api/who-we-are", whoWeAreRoutes);
app.use("/api/featured-services", featuredServicesRoutes);
app.use("/api/healthcare-sectors", healthcareSectorsRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api/glimpse", glimpseRoutes);
app.use("/api/client-documents", clientDocumentRoutes);
app.use("/api/supported-by", supportedByRoutes);
app.use("/api/introduction", introductionRoutes);
app.use("/api/national-expo", nationalExpoRoutes);
app.use("/api/integrated-format", integratedFormatRoutes);
app.use("/api/why-participate", whyParticipateRoutes);
app.use("/api/new-testimonials", newTestimonialsRoutes);
app.use("/api/delegate-config", require("./routes/delegateConfigRoutes"));
app.use("/api/delegate", require("./routes/delegateRegistrationRoutes"));
app.use("/api/client", clientRoutes);
app.use("/api/parallax", parallaxRoutes);
app.use("/api/testimonials", testimonialsRoutes);
app.use("/api/counters", countersRoutes);
app.use("/api/blogs", blogsRoutes);
app.use("/api/global-platform", globalPlatformRoutes);
app.use("/api/vision-mission", visionMissionRoutes);
app.use("/api/why-attend", whyAttendRoutes);
app.use("/api/who-should-attend", whoShouldAttendRoutes);
app.use("/api/organized-by", organizedByRoutes);
app.use("/api/why-exhibit-manage", whyExhibitRoutes);
app.use("/api/seo", require("./routes/seo"));
app.use("/api/seo-settings", require("./routes/seoSettings.js"));
app.use("/api/why-exhibit", require("./routes/whyExhibit"));
app.use("/api/sponsor-comparison", require("./routes/sponsorComparisonRoutes.js"));
app.use("/api/partner-categories", require("./routes/partnerCategoriesRoutes.js"));
app.use("/api/logistic-partner", require("./routes/logisticPartnerRoutes.js"));
app.use("/api/printing-branding-partner", require("./routes/printingBrandingPartnerRoutes.js"));
app.use("/api/hospitality-partner", require("./routes/hospitalityPartnerRoutes.js"));
app.use("/api/why-visit", require("./routes/whyVisit"));
app.use("/api/hero-background", require("./routes/heroBackground"));
app.use("/api/exhibitor-profile", require("./routes/exhibitorProfile"));
app.use("/api/e-promotion", require("./routes/ePromotion"));
app.use("/api/e-promotion-packages", require("./routes/e_promotion/EPromotionRoutes"));
app.use("/api/bsm-testimonials", require("./routes/buyer_saller_meet/BSMTestimonialRoutes"));
app.use("/api/stall-vendor", stallVendorRoutes);
app.use("/api/partners", require("./routes/partners"));
app.use("/api/exhibitor", exhibitorRoutes);
app.use("/api/advisory-members", advisoryRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/gallery-category", galleryCategoryRoutes);
app.use("/api/contact-enquiry", contactEnquiryRoutes);
app.use("/api/speaker-nomination", require("./routes/speakerRoutes"));
app.use("/api/awards-nomination", require("./routes/awardsNominationRoutes"));
app.use("/api/award-categories", require("./routes/awardCategoryRoutes"));
app.use("/api/awards-gallery", require("./routes/awardsGalleryRoutes"));
app.use("/api/buyer-registration", require("./routes/buyerRegistration"));
app.use("/api/international-exhibitor", require("./routes/internationalExhibitorRoutes"));
app.use("/api/international-buyer", require("./routes/internationalBuyerRoutes"));
app.use("/api/buyer-leads", require("./routes/buyerLeadRoutes"));
app.use("/api/seller-registration", sellerRegistrationRoutes);
app.use("/api/advisory-nomination", require("./routes/advisoryNomination"));
app.use("/api/social-media", socialMediaRoutes);
app.use("/api/travel-accommodation", require("./routes/travelAccommodationRoutes"));
app.use("/api/verify", require("./routes/verify"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/otp", require("./routes/otpRoutes"));
app.use('/api/exhibitor-registration', exhibitorRegistrationRoutes);
app.use('/api/exhibitor-auth', require('./routes/exhibitorAuth'));
app.use('/api/buyer-auth', require('./routes/buyerAuth'));
app.use('/api/seller-auth', require('./routes/sellerAuth'));
app.use('/api/stalls', stallRoutes);
app.use('/api/payment', require('./routes/payment'));
app.use('/api/registrations', require('./routes/registrations'));
app.use('/api/events', eventRoutes);
app.use('/api/stall-rates', stallRateRoutes);
app.use('/api/terms-and-conditions', termsAndConditionsRoutes);
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/policies', require('./routes/policyRoutes'));
app.use('/api/dashboard-banners', require('./routes/dashboardBannerRoutes'));
app.use('/api/bsm', require('./routes/bsmRoutes'));
app.use('/api/psm-claim', require('./routes/psmClaimRoutes'));
app.use('/api/msme-pms-scheme', msmePmsSchemeRoutes);
app.use('/api/paper-presentation', require('./routes/paperPresentationRoutes'));
app.use('/api/poster-presentation', require('./routes/posterPresentationRoutes'));
app.use('/api/abstract-presentation', require('./routes/abstractPresentationRoutes'));
app.use('/api/certificate-data', require('./routes/certificateDataRoutes'));
app.use('/api/certificate-recipients', require('./routes/certificateRecipientRoutes'));
app.use('/api/arogya-certificate-config', require('./routes/arogyaCertificateConfigRoutes'));
app.use("/api/media-registration", mediaRegistrationRoutes);
app.use("/api/partner-registration", require("./routes/partnerRegistration"));
app.use("/api/exhibitor-hero-slider", exhibitorHeroSliderRoutes);
app.use("/api/upcoming-events", require("./routes/upcomingEventRoutes"));
app.use("/api/upcoming-brands", require("./routes/upcomingBrands"));

app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/exhibitor-activity-logs", exhibitorActivityLogRoutes);
app.use("/api/banks", bankListRoutes);
app.use("/api/bank-options", bankOptionRoutes);
app.use("/api/whatsapp", commonWhatsappRoutes);
app.use("/api/crm-cities", crmCityRoutes);
app.use("/api/crm-countries", crmCountryRoutes);
app.use("/api/crm-events", crmEventRoutes);
app.use("/api/crm-exhibator-reviews", crmExhibatorReviewRoutes);
app.use("/api/crm-exhibitor-categories", crmExhibitorCategoryRoutes);
app.use("/api/crm-login-logs", crmLoginLogRoutes);
app.use("/api/crm-lpu2018", crmLpu2018Routes);
app.use("/api/nature-of-business", natureOfBusinessRoutes);
app.use("/api/data-source", dataSourceRoutes);
app.use("/api/crm-states", crmStateRoutes);
app.use("/api/users", crmUserRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/crm-follow-ups", require("./routes/crmFollowUpRoutes"));
app.use("/api/client-contacts", require('./routes/clientContactRoutes'));
app.use("/api/status-option", statusOptionRoutes);
app.use("/api/exhibition-roles", exhibitionRoleRoutes);
app.use("/api/next-action", nextActionRoutes);
app.use("/api/crm-messages", whatsappMessageRoutes);
app.use("/api/estimate-terms-config", estimateTermsConfigRoutes);
app.use("/api", loginRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/estimates", estimateRoutes);
app.use("/api/perinvoice", perInvoiceRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/delivery-challans", deliveryChallanRoutes);
app.use("/api/creditnotes", creditNoteRoutes);
app.use("/api/debitnotes", debitNoteRoutes);
app.use("/api/account-debit-notes", accountDebitNoteRoutes);
app.use("/api/account-overview", require("./routes/accountOverviewRoutes"));
app.use("/api/client-ledger", require("./routes/clientLedgerRoutes"));
app.use("/api/accounts-receivable", require("./routes/accountsReceivableRoutes"));
app.use("/api/payment-adjustments", require("./routes/paymentAdjustmentRoutes"));
app.use("/api/imprest", require("./routes/imprestRoutes"));
app.use("/api/corporate-visitors", corporateVisitorRoutes);
app.use("/api/international-visitors", internationalVisitorRoutes);
app.use("/api/general-visitors", generalVisitorRoutes);
app.use("/api/group-visitors", groupVisitorRoutes);
app.use("/api/health-camp-visitors", freeHealthCampRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/communications", require("./routes/communicationRoutes"));
app.use("/api/service-details", serviceDetailRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/vacancies", vacancyRoutes);
app.use("/api/career", careerRoutes);
app.use("/api/facilities", facilityRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/visitor-reviews", visitorReviewRoutes);
app.use("/api/visitor-auth", visitorAuthRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/floating-videos", floatingVideoRoutes);
app.use("/api/sponsorship-enquiry", sponsorshipEnquiryRoutes);
app.use("/api/expo-support-enquiry", expoSupportEnquiryRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/ownership-transfer", require("./routes/ownershipTransferRoutes"));
app.use("/api/previous-exhibitions", previousExhibitionRoutes);

app.use("/api/sidebar-theme", require("./routes/sidebarThemeRoutes"));
app.use("/api/custom-pages", require("./routes/customPageRoutes"));
app.use("/api/pdf-manager", require("./routes/pdfManagerRoutes"));
app.use("/api/portfolio-gallery", require("./routes/portfolioGalleryRoutes"));
app.use("/api/email-logs", require("./routes/emailLogRoutes"));
app.use("/api/crm-email", require("./routes/crmEmailRoutes"));
app.use("/api/whatsapp-logs", require("./routes/whatsAppLogRoutes"));
app.use("/api/message-templates", require("./routes/messageTemplateRoutes"));
app.use("/api/business-types", businessTypeRoutes);
app.use("/api/lead-type-of-business", leadTypeOfBusinessRoutes);
app.use("/api/lead-industry", leadIndustryRoutes);
app.use("/api/accessory-categories", accessoryCategoryRoutes);
app.use("/api/annual-turnovers", annualTurnoverRoutes);
app.use("/api/meeting-priorities", meetingPriorityLevelRoutes);
app.use("/api/primary-products", primaryProductInterestsRoutes);
app.use("/api/secondary-products", secondaryProductRoutes);
app.use("/api/stall-accessories", stallAccessoryRoutes);
app.use("/api/stall-products", require('./routes/stallProductRoutes'));
app.use("/api/units", unitRoutes);
app.use("/api/document-requirements", documentRequirementRoutes);
app.use("/api/client-documents", clientDocumentRoutes);
app.use("/api/seller-subscription-plans", sellerSubscriptionPlanRoutes);
app.use("/api/exchange-rate", require('./routes/exchangeRateRoutes'));
app.use("/api/brochure-leads", require('./routes/brochureLeadRoutes'));
app.use("/api/chat", require('./routes/chatRoutes'));
app.use("/api/exhibitor-leads", require('./routes/exhibitorLeadCaptureRoutes'));
app.use("/api/exhibitor-feedback", require('./routes/exhibitorFeedbackRoutes'));
app.use("/api/exhibitor-pass-requests", require('./routes/exhibitorPassRequestRoutes'));
app.use("/api/exhibitor-pass-config", require('./routes/exhibitorPassConfigRoutes'));
app.use("/api/pass-templates", require('./routes/passTemplateRoutes'));
app.use("/api/generated-passes", require('./routes/generatedPassRoutes'));
app.use("/api/calls", require('./routes/callRoutes'));
app.use("/api/marketing-toolkit", marketingToolkitRoutes);
app.use("/api/agenda", agendaRoutes);
app.use("/api/conference-testimonials", conferenceTestimonialsRoutes);
app.use("/api/exhibitor-testimonials", exhibitorTestimonialsRoutes);
app.use("/api/seller-portal", require("./routes/sellerPortalRoutes"));
app.use("/api/event-overview", eventOverviewRoutes);
app.use("/api/about-organizer", aboutOrganizerRoutes);
app.use("/api/our-journey", ourJourneyRoutes);
app.use("/api/penalty", require('./routes/penaltyRoutes'));
app.use("/api/payment-delay", require('./routes/paymentDelayRoutes'));
app.use("/api/speaker", require('./routes/speaker'));
app.use("/api/conference-days", conferenceDayRoutes);
app.use("/api/conference-tracks", conferenceTrackRoutes);
app.use("/api/distinguished-speakers", require('./routes/distinguishedSpeakers'));
app.use("/api/marketing-materials", require('./routes/marketingMaterialRoutes'));
app.use("/api/user-targets", require("./routes/userTargetRoutes"));
app.use("/api/reminders", require("./routes/reminderRoutes"));
app.use("/api/seed", seedRoutes);

// A file upload rejected by multer (oversized file, disallowed type, etc.)
// calls next(err) instead of sending a response — without this handler it
// falls through to Express's default error page (a raw HTML stack trace,
// HTTP 500) instead of the JSON error the frontend expects, making the
// upload look like it silently did nothing.
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'File is too large. Maximum allowed size is 10 MB.',
      LIMIT_FILE_COUNT: 'Too many files selected.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field.',
    };
    return res.status(400).json({ success: false, message: messages[err.code] || err.message });
  }
  if (err) {
    console.error('Unhandled request error:', err);
    const message = process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : (err.message || 'Internal server error');
    return res.status(err.status || 500).json({ success: false, message });
  }
  next();
});

// ── Initialize Cron Jobs ──────────────────────────────────────────────────────
// Disabled per request (2026-08-07). Uncomment to re-enable.
// const { initPaymentWarningCron } = require('./jobs/paymentWarningCron');
// initPaymentWarningCron();
// const { initReminderCron } = require('./jobs/reminderCron');
// initReminderCron();
// const { initExhibitionReminderCron } = require('./jobs/exhibitionReminderCron');
// initExhibitionReminderCron();

// ── Socket.io setup ───────────────────────────────────────────────────────────
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: corsOriginValidator, methods: ['GET', 'POST'], credentials: true }
});
app.set('io', io);

// Authenticated namespace used only by the attendance-app employee communication module.
// Identity comes from the signed JWT, never from client-supplied user IDs.
const { getJwtSecret } = require('./utils/jwtSecret');
const communicationIo = io.of('/communications');
app.set('communicationIo', communicationIo);
communicationIo.use(async (socket, next) => {
  try {
    const raw = socket.handshake.auth?.token || socket.handshake.headers?.authorization || '';
    const token = String(raw).replace(/^Bearer\s+/i, '');
    if (!token) return next(new Error('Authentication required.'));
    const decoded = jwt.verify(token, getJwtSecret());
    const id = String(decoded?.id || decoded?._id || '');
    if (!mongoose.Types.ObjectId.isValid(id)) return next(new Error('Invalid authenticated user.'));
    const CommunicationUser = require('./models/User');
    const user = await CommunicationUser.findOne({ _id: id, status: 'Active' })
      .select('_id username fullName role')
      .lean();
    const normalizedRole = String(user?.role || '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!user || normalizedRole === 'exhibitor') {
      return next(new Error('Employee communication access denied.'));
    }
    socket.user = { ...decoded, ...user, id: String(user._id), role: user.role };
    return next();
  } catch (_) {
    return next(new Error('Invalid or expired token.'));
  }
});
communicationIo.on('connection', socket => {
  const id = String(socket.user?.id || socket.user?._id || '');
  if (!mongoose.Types.ObjectId.isValid(id)) return socket.disconnect(true);
  socket.join(`user:${id}`);
  socket.broadcast.emit('presence:changed', { userId: id, online: true, at: new Date() });
  socket.on('message:delivered', async payload => {
    try {
      const CommunicationMessage = require('./models/CommunicationMessage');
      const CommunicationConversation = require('./models/CommunicationConversation');
      const messageId = String(payload?.messageId || '');
      if (!mongoose.Types.ObjectId.isValid(messageId)) return;
      const message = await CommunicationMessage.findById(messageId);
      if (!message || String(message.senderId) === id) return;
      const conversation = await CommunicationConversation.findById(message.conversationId).lean();
      if (!conversation || ![String(conversation.superAdminId), String(conversation.employeeId)].includes(id)) return;
      if (!message.deliveredAt) {
        message.deliveredAt = new Date();
        await message.save();
      }
      const event = {
        conversationId: conversation._id,
        messageIds: [message._id],
        recipientId: id,
        deliveredAt: message.deliveredAt
      };
      communicationIo.to(`user:${conversation.superAdminId}`).emit('message:delivered', event);
      communicationIo.to(`user:${conversation.employeeId}`).emit('message:delivered', event);
    } catch (error) {
      console.error('Communication message delivery acknowledgement failed:', error.message);
    }
  });
  socket.on('call:signal', async payload => {
    try {
      const CommunicationCall = require('./models/CommunicationCall');
      const call = await CommunicationCall.findById(payload?.callId).lean();
      if (!call || call.status !== 'accepted'
        || ![String(call.callerId), String(call.calleeId)].includes(id)) return;
      const recipientId = String(call.callerId) === id ? call.calleeId : call.callerId;
      communicationIo.to(`user:${recipientId}`).emit('call:signal', {
        callId: call._id,
        fromUserId: id,
        signal: payload.signal
      });
    } catch (error) {
      console.error('Communication call signal failed:', error.message);
    }
  });
  socket.on('disconnect', () => {
    socket.broadcast.emit('presence:changed', { userId: id, online: false, at: new Date() });
  });
});

const ChatMessage = require('./models/ChatMessage');

// Track online users: socketId → { userId, userType, roomId, userName }
const onlineUsers = new Map();
// Track roomId → Set of socketIds
const roomSockets = new Map();

io.use((socket, next) => {
  try {
    const raw = socket.handshake.auth?.token || socket.handshake.headers?.authorization || '';
    const token = String(raw).replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return next(new Error('Authentication required.'));
    }
    const decoded = jwt.verify(token, getJwtSecret());
    socket.user = decoded;
    next();
  } catch (_) {
    return next(new Error('Invalid or expired socket token.'));
  }
});

io.on('connection', (socket) => {

  // Join a chat room
  socket.on('join_room', ({ roomId, userId, userType, userName } = {}) => {
    if (!roomId) return;
    const role = String(socket.user?.role || '').toLowerCase();
    const authId = String(socket.user?.id || socket.user?._id || '');
    if ((role === 'exhibitor' || role === 'buyer') && String(roomId) !== authId) {
      return;
    }
    const effectiveId = authId || userId;
    socket.join(roomId);
    onlineUsers.set(socket.id, { userId: effectiveId, userType: role || userType, roomId, userName });
    if (!roomSockets.has(roomId)) roomSockets.set(roomId, new Set());
    roomSockets.get(roomId).add(socket.id);

    // Tell everyone in room this user is online
    io.to(roomId).emit('user_status', { userId: effectiveId, userType: role || userType, userName, online: true });
  });

  // Admin joins global notification room
  socket.on('join_admin', ({ adminId, adminName } = {}) => {
    const role = String(socket.user?.role || '').toLowerCase();
    if (!role || ['exhibitor', 'buyer', 'seller', 'visitor', 'delegate'].includes(role)) {
      return;
    }
    const resolvedName = socket.user?.username || adminName || 'Admin';
    const resolvedId = String(socket.user?.id || socket.user?._id || adminId || '');
    socket.join('admin_room');
    if (resolvedName) socket.join(`admin_room_${resolvedName.toLowerCase()}`);
    if (resolvedId) onlineUsers.set(socket.id, { userId: resolvedId, userType: 'admin', roomId: 'admin_room', userName: resolvedName });
  });

  // Lightweight room used for app-wide exhibitor operational notifications.
  socket.on('join_exhibitor', ({ exhibitorId, token } = {}) => {
    try {
      const decoded = jwt.verify(String(token || ''), process.env.JWT_SECRET);
      const authenticatedId = String(decoded.id || decoded._id || '');
      if (decoded.role === 'exhibitor'
        && authenticatedId === String(exhibitorId)
        && mongoose.Types.ObjectId.isValid(authenticatedId)) {
        socket.join(`exhibitor:${authenticatedId}`);
      }
    } catch (_) {
      // Invalid clients are not allowed into exhibitor operational rooms.
    }
  });

  // Send message
  socket.on('send_message', async ({ roomId, exhibitorRegistrationId, exhibitorName, buyerRegistrationId, buyerName, senderType, senderId, senderName, message }) => {
    if (mongoose.connection.readyState !== 1) return;
    try {
      const roomSocketIds = roomSockets.get(roomId) || new Set();
      const otherOnline = [...roomSocketIds].some(sid => {
        const u = onlineUsers.get(sid);
        return u && u.userId !== senderId;
      });

      const msg = await ChatMessage.create({
        roomId,
        exhibitorRegistrationId, exhibitorName,
        buyerRegistrationId, buyerName,
        senderType, senderId, senderName, message,
        readByExhibitor: senderType === 'exhibitor' || otherOnline,
        readByBuyer: senderType === 'buyer' || otherOnline,
        readByAdmin: senderType === 'admin' || otherOnline,
      });

      io.to(roomId).emit('receive_message', msg);

      if (otherOnline) {
        io.to(roomId).emit('messages_seen', { roomId, seenBy: senderType });
      }

      // Notification logic
      if (senderType === 'exhibitor') {
        const ExhibitorRegistration = require('./models/ExhibitorRegistration');
        const exhibitor = await ExhibitorRegistration.findById(exhibitorRegistrationId).select('spokenWith');
        const targetRoom = (exhibitor && exhibitor.spokenWith) ? `admin_room_${exhibitor.spokenWith.toLowerCase()}` : 'admin_room';

        const payload = {
          roomId, exhibitorName, lastMessage: message,
          lastMessageAt: msg.createdAt, lastSenderType: senderType,
          unreadIncrement: !otherOnline ? 1 : 0,
          spokenWith: exhibitor?.spokenWith || ''
        };

        io.to(targetRoom).emit('room_updated', payload);
        if (targetRoom !== 'admin_room') {
          io.to('admin_room').emit('room_updated', payload);
        }
      } else if (senderType === 'buyer') {
        // Buyer notification to admin
        io.to('admin_room').emit('room_updated', {
          roomId, buyerName, lastMessage: message,
          lastMessageAt: msg.createdAt, lastSenderType: senderType,
          unreadIncrement: !otherOnline ? 1 : 0,
          isBuyer: true
        });
      }
    } catch (err) {
      console.error('Chat save error:', err.message);
    }
  });

  // Mark messages as read
  socket.on('mark_read', async ({ roomId, readerType }) => {
    if (mongoose.connection.readyState !== 1) return;
    try {
      if (readerType === 'admin') {
        await ChatMessage.updateMany({ roomId, senderType: { $in: ['exhibitor', 'buyer'] }, readByAdmin: false }, { readByAdmin: true });
      } else if (readerType === 'exhibitor') {
        await ChatMessage.updateMany({ roomId, senderType: 'admin', readByExhibitor: false }, { readByExhibitor: true });
      } else if (readerType === 'buyer') {
        await ChatMessage.updateMany({ roomId, senderType: 'admin', readByBuyer: false }, { readByBuyer: true });
      }
      io.to(roomId).emit('messages_seen', { roomId, seenBy: readerType });
    } catch (err) {
      console.error('mark_read error:', err.message);
    }
  });

  socket.on('typing', ({ roomId, senderType, senderName }) => {
    socket.to(roomId).emit('typing', { senderType, senderName, roomId });
  });
  socket.on('stop_typing', ({ roomId }) => {
    socket.to(roomId).emit('stop_typing', { roomId });
  });

  socket.on('disconnect', () => {
    const user = onlineUsers.get(socket.id);
    if (user && user.roomId !== 'admin_room') {
      io.to(user.roomId).emit('user_status', { userId: user.userId, userType: user.userType, online: false });
      const rs = roomSockets.get(user.roomId);
      if (rs) { rs.delete(socket.id); if (rs.size === 0) roomSockets.delete(user.roomId); }
    }
    onlineUsers.delete(socket.id);
  });
});

databaseReady
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} with Socket.io`);

      // Start background services only after MongoDB is ready.
      // Disabled per request (2026-08-07). Uncomment to re-enable.
      // const { initCommunicationCallCron } = require('./jobs/communicationCallCron');
      // initCommunicationCallCron(communicationIo);
      // const { startImapPoller } = require("./services/imapPollerService");
      // startImapPoller();
    });
  })
  .catch((error) => {
    console.error("❌ MongoDB connection failed. Server was not started:", error.message);
    process.exitCode = 1;
  });
