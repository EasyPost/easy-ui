/**
 * The EasyPost docs site's sidebar nav, as easypost-web-docs builds it from
 * its pages' `_meta.json` files: four sections, split into groups by its
 * separators, with folders of pages nested under their own page. For stories
 * only, to try the sidebar with a real site's size and depth.
 */
export type DocsNavNode = {
  label: string;
  /** A page of its own; groups made from separators have none */
  href?: string;
  /** Which of the story's icons a section has */
  icon?: "api" | "carriers" | "guides" | "libraries";
  children?: DocsNavNode[];
};

/** The page the docs site story is on */
export const docsCurrentHref = "#guides/address-verification-guide";

export const docsNav: DocsNavNode[] = [
  {
    label: "API Docs",
    href: "#docs",
    icon: "api",
    children: [
      {
        label: "Core",
        children: [
          {
            label: "Authentication",
            href: "#docs/authentication",
          },
          {
            label: "EasyPost Objects",
            href: "#docs/easypost-objects",
          },
          {
            label: "Errors",
            href: "#docs/errors",
          },
          {
            label: "Pagination",
            href: "#docs/pagination",
          },
        ],
      },
      {
        label: "Basics",
        children: [
          {
            label: "Address",
            href: "#docs/addresses",
          },
          {
            label: "Insurance",
            href: "#docs/insurance",
            children: [
              {
                label: "Claims",
                href: "#docs/insurance/claims",
              },
            ],
          },
          {
            label: "USPS Claims",
            href: "#docs/carrier-claims",
            children: [
              {
                label: "UspsClaim",
                href: "#docs/carrier-claims/usps-claims",
              },
            ],
          },
          {
            label: "Luma",
            href: "#docs/luma",
          },
          {
            label: "Parcel",
            href: "#docs/parcels",
          },
          {
            label: "Shipment",
            href: "#docs/shipments",
            children: [
              {
                label: "Form",
                href: "#docs/shipments/forms",
              },
              {
                label: "Messages",
                href: "#docs/shipments/messages",
              },
              {
                label: "Options",
                href: "#docs/shipments/options",
              },
              {
                label: "Rate",
                href: "#docs/shipments/rates",
              },
              {
                label: "Return",
                href: "#docs/shipments/returns",
              },
              {
                label: "Shipping Insurance",
                href: "#docs/shipments/shipping-insurance",
              },
              {
                label: "Shipping Refund",
                href: "#docs/shipments/shipping-refund",
              },
              {
                label: "Shipping SmartRate",
                href: "#docs/shipments/shipping-smartrate",
              },
              {
                label: "TaxIdentifier",
                href: "#docs/shipments/tax-identifiers",
              },
            ],
          },
          {
            label: "SmartRate",
            href: "#docs/smartrate",
          },
          {
            label: "Tracker",
            href: "#docs/trackers",
          },
        ],
      },
      {
        label: "Advanced",
        children: [
          {
            label: "Batch",
            href: "#docs/batches",
          },
          {
            label: "Carrier Metadata",
            href: "#docs/carrier-metadata",
          },
          {
            label: "CustomsInfo",
            href: "#docs/customs-infos",
          },
          {
            label: "CustomsItem",
            href: "#docs/customs-items",
          },
          {
            label: "EndShipper",
            href: "#docs/endshippers",
          },
          {
            label: "Event",
            href: "#docs/events",
            children: [
              {
                label: "Payloads",
                href: "#docs/events/payloads",
              },
            ],
          },
          {
            label: "Fee",
            href: "#docs/fees",
          },
          {
            label: "Order",
            href: "#docs/orders",
          },
          {
            label: "Pickup",
            href: "#docs/pickups",
          },
          {
            label: "ReadyDocs",
            href: "#docs/readydocs",
          },
          {
            label: "Refund",
            href: "#docs/refunds",
          },
          {
            label: "Report",
            href: "#docs/reports",
          },
          {
            label: "ScanForm",
            href: "#docs/scan-form",
          },
          {
            label: "Webhook",
            href: "#docs/webhooks",
          },
        ],
      },
      {
        label: "Account Management",
        children: [
          {
            label: "API Keys",
            href: "#docs/api-keys",
          },
          {
            label: "CarrierAccount",
            href: "#docs/carrier-accounts",
          },
          {
            label: "CarrierType",
            href: "#docs/carrier-types",
          },
          {
            label: "Customer Portal",
            href: "#docs/customer-portals",
          },
          {
            label: "Embeddable Components",
            href: "#docs/embeddables",
          },
          {
            label: "User",
            href: "#docs/users",
            children: [
              {
                label: "Billing",
                href: "#docs/users/billing",
              },
              {
                label: "Brand",
                href: "#docs/users/brand",
              },
              {
                label: "Child Users",
                href: "#docs/users/child-users",
              },
              {
                label: "ReferralCustomer",
                href: "#docs/users/referral-customers",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    label: "Carrier Guides",
    href: "#carriers",
    icon: "carriers",
    children: [
      {
        label: "Wallet Carriers",
        children: [
          {
            label: "Canada Post Wallet",
            href: "#carriers/canada-post-wallet-guide",
          },
          {
            label: "DHL eCommerce Wallet",
            href: "#carriers/dhl-ecommerce-wallet-guide",
          },
          {
            label: "DHL Express Wallet",
            href: "#carriers/dhl-express-wallet-guide",
          },
          {
            label: "FedEx Wallet",
            href: "#carriers/fedex-wallet-guide",
          },
          {
            label: "GOFO Wallet",
            href: "#carriers/gofo-wallet-guide",
          },
          {
            label: "UPS Wallet",
            href: "#carriers/ups-wallet-guide",
          },
          {
            label: "USA Export - Powered by Asendia",
            href: "#carriers/usa-export-pba-guide",
          },
          {
            label: "USPS",
            href: "#carriers/usps-guide",
          },
          {
            label: "USPS Ship",
            href: "#carriers/usps-ship-guide",
          },
          {
            label: "Veho Wallet",
            href: "#carriers/veho-wallet-guide",
          },
        ],
      },
      {
        label: "Additional Carriers",
        children: [
          {
            label: "1st Choice Delivery",
            href: "#carriers/first-choice-delivery-guide",
          },
          {
            label: "Accurate Courier Express",
            href: "#carriers/accurate-courier-express-guide",
          },
          {
            label: "Amazon Shipping",
            href: "#carriers/amazon-shipping-guide",
          },
          {
            label: "APC Postal Logistics",
            href: "#carriers/apc-guide",
          },
          {
            label: "Asendia USA",
            href: "#carriers/asendia-guide",
          },
          {
            label: "Australia Post",
            href: "#carriers/australia-post-guide",
          },
          {
            label: "Better Trucks",
            href: "#carriers/better-trucks-guide",
          },
          {
            label: "Blue Streak",
            href: "#carriers/blue-streak-guide",
          },
          {
            label: "Canada Post BYOCA",
            href: "#carriers/canada-post-byoca-guide",
          },
          {
            label: "Canpar",
            href: "#carriers/canpar-guide",
          },
          {
            label: "CDL Last Mile Solutions",
            href: "#carriers/cdl-guide",
          },
          {
            label: "Correos",
            href: "#carriers/correos-guide",
          },
          {
            label: "Courier Express",
            href: "#carriers/courier-express-guide",
          },
          {
            label: "CouriersPlease",
            href: "#carriers/couriersplease-guide",
          },
          {
            label: "CS Logistics",
            href: "#carriers/cs-logistics-guide",
          },
          {
            label: "CTT Express",
            href: "#carriers/ctt-express-guide",
          },
          {
            label: "CTT Express Spain",
            href: "#carriers/ctt-express-spain-guide",
          },
          {
            label: "DAI Post",
            href: "#carriers/dai-post-guide",
          },
          {
            label: "Deutsche Post UK",
            href: "#carriers/deutsche-post-uk-guide",
          },
          {
            label: "DHL eCommerce BYOCA",
            href: "#carriers/dhl-ecommerce-byoca-guide",
          },
          {
            label: "DHL Express BYOCA",
            href: "#carriers/dhl-express-byoca-guide",
          },
          {
            label: "DoorDash",
            href: "#carriers/doordash-guide",
          },
          {
            label: "Douglas Express Delivery",
            href: "#carriers/douglas-express-delivery-guide",
          },
          {
            label: "DPD",
            href: "#carriers/dpd-guide",
          },
          {
            label: "DPD NL",
            href: "#carriers/dpdnl-guide",
          },
          {
            label: "DPD UK",
            href: "#carriers/dpduk-guide",
          },
          {
            label: "eHub",
            href: "#carriers/ehub-guide",
          },
          {
            label: "ePost Global",
            href: "#carriers/epost-global-guide",
          },
          {
            label: "Estafeta",
            href: "#carriers/estafeta-guide",
          },
          {
            label: "EVRi",
            href: "#carriers/evri-guide",
          },
          {
            label: "FedEx BYOCA",
            href: "#carriers/fedex-byoca-guide",
          },
          {
            label: "Flexport Parcel",
            href: "#carriers/flexport-parcel-guide",
          },
          {
            label: "GIO Express",
            href: "#carriers/gio-express-guide",
          },
          {
            label: "GLS US",
            href: "#carriers/gls-guide",
          },
          {
            label: "GOFO BYOCA",
            href: "#carriers/gofo-byoca-guide",
          },
          {
            label: "GOFO/CIRRO E-Commerce",
            href: "#carriers/cirro-e-commerce-guide",
          },
          {
            label: "Gori Company dba ShipBae",
            href: "#carriers/gori-guide",
          },
          {
            label: "Hailify",
            href: "#carriers/hailify-guide",
          },
          {
            label: "Henry Industries",
            href: "#carriers/henry-industries-guide",
          },
          {
            label: "Interlink Express",
            href: "#carriers/interlink-express-guide",
          },
          {
            label: "Jet Transportation",
            href: "#carriers/jet-transportation-guide",
          },
          {
            label: "Jitsu",
            href: "#carriers/jitsu-guide",
          },
          {
            label: "Loomis Express",
            href: "#carriers/loomis-express-guide",
          },
          {
            label: "LSO",
            href: "#carriers/lso-guide",
          },
          {
            label: "Maersk Parcel",
            href: "#carriers/maersk-guide",
          },
          {
            label: "MRW",
            href: "#carriers/mrw-guide",
          },
          {
            label: "OnTrac",
            href: "#carriers/ontrac-guide",
          },
          {
            label: "Optima",
            href: "#carriers/optima-guide",
          },
          {
            label: "OSM Worldwide",
            href: "#carriers/osm-guide",
          },
          {
            label: "OSM Worldwide v2",
            href: "#carriers/osm-v2-guide",
          },
          {
            label: "Point2Point Global (P2P)",
            href: "#carriers/p2p-guide",
          },
          {
            label: "Passport Global",
            href: "#carriers/passport-global-guide",
          },
          {
            label: "Purolator",
            href: "#carriers/purolator-guide",
          },
          {
            label: "Quick Courier",
            href: "#carriers/quick-courier-guide",
          },
          {
            label: "Roadie",
            href: "#carriers/roadie-guide",
          },
          {
            label: "Rover",
            href: "#carriers/rover-guide",
          },
          {
            label: "Royal Mail",
            href: "#carriers/royal-mail-guide",
          },
          {
            label: "Royal Mail v3",
            href: "#carriers/royal-mail-v3-guide",
          },
          {
            label: "SEKO OmniParcel",
            href: "#carriers/seko-omniparcel-guide",
          },
          {
            label: "SF Express",
            href: "#carriers/sf-express-guide",
          },
          {
            label: "SmartKargo",
            href: "#carriers/smartkargo-guide",
          },
          {
            label: "Sonic",
            href: "#carriers/sonic-guide",
          },
          {
            label: "Spee-Dee",
            href: "#carriers/speedee-guide",
          },
          {
            label: "SpeedX",
            href: "#carriers/speedx-guide",
          },
          {
            label: "Sway",
            href: "#carriers/sway-guide",
          },
          {
            label: "Swyft",
            href: "#carriers/swyft-guide",
          },
          {
            label: "TCC",
            href: "#carriers/tcc-guide",
          },
          {
            label: "TForce Logistics",
            href: "#carriers/tforce-logistics-guide",
          },
          {
            label: "UPS BYOCA",
            href: "#carriers/ups-byoca-guide",
          },
          {
            label: "UDS",
            href: "#carriers/uds-guide",
          },
          {
            label: "UniUni",
            href: "#carriers/uniuni-guide",
          },
          {
            label: "Veho BYOCA",
            href: "#carriers/veho-byoca-guide",
          },
        ],
      },
    ],
  },
  {
    label: "Guides",
    href: "#guides",
    icon: "guides",
    children: [
      {
        label: "Core Guides",
        children: [
          {
            label: "Getting Started",
            href: "#guides/getting-started",
          },
          {
            label: "Address Verification",
            href: "#guides/address-verification-guide",
          },
          {
            label: "Errors",
            href: "#guides/errors-guide",
          },
          {
            label: "Tracking",
            href: "#guides/tracking-guide",
          },
          {
            label: "Webhooks",
            href: "#guides/webhooks-guide",
          },
        ],
      },
      {
        label: "White Label",
        children: [
          {
            label: "Forge Overview",
            href: "#guides/forge-overview",
          },
          {
            label: "How Forge Works",
            href: "#guides/how-forge-works",
          },
          {
            label: "Get Started with Forge",
            href: "#guides/get-started-with-forge",
            children: [
              {
                label: "Centralized (Self-Managed Billing) Guide",
                href: "#guides/get-started-with-forge/self-managed-billing-guide",
              },
              {
                label: "Decentralized (EasyPost-Managed Billing) Guide",
                href: "#guides/get-started-with-forge/easypost-managed-billing-guide",
              },
              {
                label: "Decentralized (with Stripe Connect)",
                href: "#guides/get-started-with-forge/decentralized-with-stripe-connect",
              },
            ],
          },
          {
            label: "Embeddable Components",
            href: "#guides/embeddables-guide",
          },
        ],
      },
      {
        label: "Advanced Guides",
        children: [
          {
            label: "Batches",
            href: "#guides/batches-guide",
          },
          {
            label: "USPS Claims",
            href: "#guides/carrier-claims-guide",
          },
          {
            label: "Child Users",
            href: "#guides/child-users-guide",
          },
          {
            label: "Commercial Invoice",
            href: "#guides/commercial-invoice-guide",
          },
          {
            label: "Customs",
            href: "#guides/customs-guide",
          },
          {
            label: "Endshipper",
            href: "#guides/endshipper-guide",
          },
          {
            label: "Form",
            href: "#guides/form-guide",
          },
          {
            label: "Landed Cost",
            href: "#guides/landed-cost-guide",
          },
          {
            label: "Manifest",
            href: "#guides/manifest-guide",
          },
          {
            label: "Luma",
            href: "#guides/luma-guide",
          },
          {
            label: "Shipping Insurance",
            href: "#guides/shipping-insurance-guide",
          },
          {
            label: "Claim Messages",
            href: "#guides/claim-messages-guide",
          },
          {
            label: "SmartRate",
            href: "#guides/smartrate-guide",
          },
        ],
      },
      {
        label: "Regulatory Guides",
        children: [
          {
            label: "EU Regulatory Updates",
            href: "#guides/eu-regulatory-updates-guide",
          },
          {
            label: "CPSC Regulatory Updates",
            href: "#guides/cpsc-regulatory-updates-guide",
          },
          {
            label: "FedEx — EU Regulatory Updates",
            href: "#guides/fedex-eu-regulatory-updates-guide",
          },
          {
            label: "UPS — EU Regulatory Updates",
            href: "#guides/ups-eu-regulatory-updates-guide",
          },
          {
            label: "USPS Ship — EU Regulatory Updates",
            href: "#guides/usps-ship-eu-regulatory-updates-guide",
          },
        ],
      },
      {
        label: "Development Guides",
        children: [
          {
            label: "MCP",
            href: "#guides/mcp-guide",
          },
          {
            label: "Pin a Client Library Version",
            href: "#guides/dependency-pinning-guide",
          },
          {
            label: "Rate Limiting",
            href: "#guides/rate-limiting-guide",
          },
          {
            label: "VCR for Test Integrations",
            href: "#guides/vcr-guide",
          },
        ],
      },
    ],
  },
  {
    label: "Client Libraries",
    href: "#libraries",
    icon: "libraries",
  },
];
