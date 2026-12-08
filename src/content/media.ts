/**
 * Every swappable photo/video area on the site.
 *
 * !! KEEP IN SYNC with public/api/_slots.php - the server only accepts uploads
 * !! for slot ids listed there (that list is the security allow-list).
 *
 * Types (see src/cms/types.ts):
 *   single     - one image; an upload replaces the bundled original
 *   list       - several images; add, delete, hide originals, reorder
 *   gallery    - several photos and/or videos, mixed; add, delete, hide originals, reorder
 *
 * `group` must match a page label in labels.ts so the area shows on that page's editor too.
 *
 * Photos that belong to a text record (service cards, projects, shop products) are
 * NOT slots - they live in the content itself as "static:<key>" or an
 * "/uploads/content/..." URL. STATIC_IMAGES below maps those keys.
 *
 * The bundled originals are served from /public/assets by URL (as before the CMS),
 * so these paths must stay exactly as they are.
 */
import type { SlotDef, StaticItem } from "@/cms/types";

/** Bundled images referenced from content as "static:<key>". */
export const STATIC_IMAGES: Record<string, string> = {
  // Service cards
  equipmentRepair2: "/assets/equipmentRepair2.webp",
  dt2: "/assets/DT 2.jpg",
  embed: "/assets/Embed.webp",
  industrial: "/assets/industrial.webp",
  sideTable: "/assets/MM Side Table.jpeg",
  // Shop
  bootBrush: "/assets/bootBrush.jpg",
  outboardStand: "/assets/Outboard Stands Primed.jpeg",
  // Projects
  "project1-1": "/assets/Project1/image1.jpg",
  "project1-2": "/assets/Project1/image2.jpg",
  "project2-1": "/assets/Project2/image1.jpg",
  "project2-2": "/assets/Project2/image2.jpg",
  "project2-3": "/assets/Project2/image3.jpg",
  "project3-1": "/assets/Project3/image1.jpg",
  "project3-2": "/assets/Project3/image2.jpg",
  "project3-3": "/assets/Project3/image3.jpg",
  "project4-1": "/assets/Project4/image1.jpg",
  "project5-1": "/assets/Project5/image1.jpg",
  "project5-2": "/assets/Project5/image2.jpg",
  "project5-3": "/assets/Project5/image3.jpg",
  "project5-4": "/assets/Project5/image4.jpg",
  "project5-5": "/assets/Project5/image5.jpg",
};

const statics = (urls: string[], prefix: string): StaticItem[] =>
  urls.map((url, i) => ({ key: `${prefix}${i + 1}`, url, kind: "image" }));

const PHOTO_HINT = "JPG, PNG or WebP. Photos are shrunk automatically before uploading.";

export const MEDIA_SLOTS = {
  "mobile-welding": {
    group: "Home",
    type: "list",
    label: "Mobile Welding slideshow",
    hint: "The photos behind the Mobile Welding section, shown one after another (every 4 seconds) in this order. " + PHOTO_HINT,
    emptyText: "Nothing here yet — the Mobile Welding text still shows, without a slideshow behind it.",
    fallback: statics(
      [
        "/assets/MobileWelding/mobileWelding.jpg",
        "/assets/MobileWelding/mobileWelding2.webp",
        "/assets/MobileWelding/mobileWelding3.webp",
        "/assets/MobileWelding/mobileWelding4.webp",
        "/assets/MobileWelding/mobileWelding5.webp",
      ],
      "mobileWelding",
    ),
  },
  "custom-fabrication": {
    group: "Home",
    type: "gallery",
    label: "Custom Fabrication photos & videos",
    hint: "Shown next to the Custom Fabrication text, in this order (phones show the first 6). Click one to open it full screen.",
    fallback: statics(
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/assets/CustomFabrication/customFab${n}.webp`),
      "customFab",
    ),
  },
  "about-profile": {
    group: "About",
    type: "single",
    label: "Profile photo",
    hint: "Shown large next to \"My Story\". Portrait (taller than wide) photos work best.",
    frame: "aspect-[4/5]",
    fallback: "/assets/default-about.webp",
  },
  gallery: {
    group: "Gallery",
    type: "gallery",
    label: "Gallery photos & videos",
    hint: "Everything on the Gallery page, in this order.",
    emptyText: "Nothing here yet — the Gallery page shows \"No Images Yet\" until you add something.",
    fallback: [],
  },
} satisfies Record<string, SlotDef>;

export type MediaSlotId = keyof typeof MEDIA_SLOTS;
