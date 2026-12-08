/**
 * Every editable piece of text on the site, as it ships.
 *
 * The admin form (/admin -> page editor) is generated from the SHAPE of this
 * object, and site-data/content.json on the server only stores what the client
 * changed. Rules (see src/cms/merge.ts):
 *   - every array needs at least one item (the first item is the template for new ones)
 *   - photos inside records are "static:<key>" (see STATIC_IMAGES in media.ts)
 *     or an "/uploads/content/..." URL
 *
 * SEO meta tags are NOT here on purpose - they stay in index.html.
 */
export const DEFAULTS = {
  site: {
    contact: {
      phone: "(843) 300-9345",
      email: "michauxmetalworks@gmail.com",
      instagramHandle: "@michauxmetalworks",
      instagramUrl: "https://instagram.com/michauxmetalworks",
    },
    footer: {
      brand: "MICHAUX METALWORKS",
      tagline: "Professional mobile welding and custom fabrication services with precision and quality.",
      copyright: "© 2025 Michaux Metalworks LLC. All rights reserved.",
    },
  },

  home: {
    hero: {
      eyebrow: "Mobile welding · Custom fabrication",
      tagline: "Serving Charleston County\nand surrounding areas",
      callLabel: "Call",
      emailLabel: "Email Us",
    },
    services: {
      heading: "SERVICES",
      items: [
        {
          title: "MOBILE WELDING",
          bullets: ["Heavy Equipment Repair", "Farm Equipment Repairs", "Dump Truck Bed Repairs"],
          photo: "static:equipmentRepair2",
          photoAlt: "Heavy Equipment",
        },
        {
          title: "TRAILER & MARINE REPAIRS",
          bullets: ["Trailer Fabrication and Repair", "Boat Trailer Repairs"],
          photo: "static:dt2",
          photoAlt: "Trailer",
        },
        {
          title: "FABRICATION SERVICES",
          bullets: [
            "Architectural Metalwork",
            "Custom Gate and Handrail Fabrication",
            "Custom Awnings and Brackets",
            "Historical Wrought Iron Restoration",
          ],
          photo: "static:embed",
          photoAlt: "Structural",
        },
        {
          title: "INDUSTRIAL & SPECIALTY REPAIRS",
          bullets: ["Dumpster / Roll-Off Repairs", "Rust Repair / Replacement", "Oxygen Acetylene Cutting"],
          photo: "static:industrial",
          photoAlt: "Industrial",
        },
        {
          title: "CUSTOM FURNITURE",
          bullets: ["Handcrafted Steel & Wood Furniture", "Custom Tables & Benches", "Built-to-Spec Tables"],
          photo: "static:sideTable",
          photoAlt: "Custom Furniture",
        },
      ],
    },
    mobileWelding: {
      heading: "Mobile Welding",
      body: "Mobile welding offers the flexibility of after-hours repairs to help minimize downtime on your machines. We understand how crucial it is to keep your equipment running, so our team is available after regular business hours to provide efficient, on-site welding services. Whether it's a last-minute repair or an urgent fix, we bring our fully equipped mobile units directly to your location, ensuring that your equipment gets back to work quickly and with minimal disruption to your operations.",
    },
    customFab: {
      heading: "Custom Fabrication",
      body: "Custom fabrication provides tailored solutions designed to meet your specific project needs with precision and quality. We work closely with you to bring your ideas to life—whether it's building unique components, modifying existing structures, or creating one-of-a-kind pieces from the ground up.",
      mobileBody:
        "Custom fabrication provides tailored solutions designed to meet your specific project needs with precision and quality.",
    },
    projects: {
      heading: "PROJECTS",
      viewLabel: "View Project",
      items: [
        {
          title: "Custom Boot Brush",
          link: "https://www.instagram.com/p/DJMJiiBOCNB/",
          photos: ["static:project1-1", "static:project1-2"],
        },
        {
          title: "Cast Aluminum Crack Repair",
          link: "https://www.instagram.com/p/DHoKPDCOGQ0/",
          photos: ["static:project2-1", "static:project2-2", "static:project2-3"],
        },
        {
          title: "Mobile Boat Trailer Repair",
          link: "https://www.instagram.com/p/DH1setKScr9/",
          photos: ["static:project3-1", "static:project3-2", "static:project3-3"],
        },
        {
          title: "Flat Bar Picture Frame",
          link: "https://www.instagram.com/p/DH_8zKESVcs/",
          photos: ["static:project4-1"],
        },
        {
          title: "Wrought Iron Rebuild",
          link: "https://www.instagram.com/p/DJFIWmROGFc/",
          photos: ["static:project5-1", "static:project5-2", "static:project5-3", "static:project5-4", "static:project5-5"],
        },
      ],
    },
    contact: {
      heading: "Reach Out",
      title: "Contact Us",
      intro: "Have a project in mind or need a repair? Fill out the form below and we'll get back to you as soon as possible.",
      sendLabel: "Send Message",
    },
  },

  gallery: {
    text: {
      heading: "Gallery",
      emptyTitle: "No Images Yet",
      emptyText: "Gallery images will appear here once they're uploaded.",
    },
  },

  about: {
    story: {
      heading: "My Story",
      body: "Welding has been a part of my life since I was a kid, when I first learned alongside my dad restoring vehicles. What started as a hands-on skill quickly grew into a passion, and I continued to expand my abilities throughout college working in the equipment mechanic space.\n\nAfter three years in the general contracting industry, I decided to take the leap and turn my welding passion into a business. In early 2025, I attended *Arclabs Welding School*, earned my *AWS Certification*, and officially launched Michaux Metalworks.\n\nToday, I'm proud to offer **custom welding, fabrication, and repair services** to clients across **Charleston and the surrounding areas**. My goal is simple: combine craftsmanship, reliability, and attention to detail to deliver welding solutions you can trust.",
    },
    credentials: {
      items: [
        {
          icon: "lucide:award",
          title: "AWS Certified",
          text: "American Welding Society certified professional ensuring quality and safety standards",
        },
        {
          icon: "lucide:wrench",
          title: "Hands-On Experience",
          text: "Years of experience in equipment mechanics and general contracting",
        },
        {
          icon: "lucide:shield-check",
          title: "Fully Insured",
          text: "Comprehensive insurance coverage providing peace of mind for every project",
        },
      ],
    },
    cta: {
      heading: "Ready to Start Your Project?",
      text: "Let's bring your vision to life with expert welding and fabrication services you can trust.",
      callLabel: "Call",
      contactLabel: "Get In Touch",
    },
  },

  shop: {
    intro: {
      heading: "Shop",
      subheading: "Custom metalwork products - Contact us for pricing",
    },
    products: {
      items: [
      {
        name: "Double Step Boot Brush",
        description:
          "Keep your boots clean on the go with this heavy-duty, hitch-mounted boot brush—perfect for outdoor adventures, work sites, and muddy trails.",
        photo: "static:bootBrush",
      },
      {
        name: "Outboard Stand",
        description:
          "Securely store and effortlessly move your outboards with this durable, space-saving stand designed for permanent storage and easy mobility.",
        photo: "static:outboardStand",
      },
      {
        name: "Travertine Side Table",
        description: "Handcrafted custom metal side table for indoor or outdoor use.",
        photo: "static:sideTable",
      },
      ],
    },
  },
};

export type Content = typeof DEFAULTS;

/** "(843) 300-9345" -> "tel:843-300-9345" (the format the site has always used). */
export function telLink(phone: string): string {
  const d = (phone ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `tel:${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : `tel:${d}`;
}

/** "(843) 300-9345" -> "843.300.9345" (used on the call buttons). */
export function dottedPhone(phone: string): string {
  const d = (phone ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}` : phone;
}
