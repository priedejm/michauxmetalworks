import React from "react";
import { Toaster } from "sonner";
import { AdminApp, type AdminConfig } from "@/cms/admin/AdminApp";
import { resolveImage } from "@/cms/SiteData";
import { DEFAULTS } from "@/content/defaults";
import { MEDIA_SLOTS } from "@/content/media";
import { LABELS } from "@/content/labels";

const CONFIG: AdminConfig = {
  siteName: "Michaux Metalworks",
  defaults: DEFAULTS as unknown as Record<string, unknown>,
  labels: LABELS,
  slots: MEDIA_SLOTS,
  resolveImage,
  accent: "#2563eb",
  heroSlot: "about-profile",
};

/** /admin - the Content Studio. Kept out of search engines. */
const AdminRoute: React.FC = () => {
  React.useEffect(() => {
    const prevTitle = document.title;
    document.title = "Site Admin | Michaux Metalworks";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, []);

  return (
    <>
      <AdminApp config={CONFIG} />
      <Toaster position="top-center" richColors closeButton />
    </>
  );
};

export default AdminRoute;
