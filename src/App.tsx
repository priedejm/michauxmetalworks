import React, { Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import RouteFallback from "./components/RouteFallback";
import { SiteDataProvider } from "./cms/SiteData";
import "./index.css";

const HomePage = React.lazy(() => import("./pages/HomePage"));
const GalleryPage = React.lazy(() => import("./pages/GalleryPage"));
const StorePage = React.lazy(() => import("./pages/StorePage"));
const AboutPage = React.lazy(() => import("./pages/AboutPage"));
const AdminRoute = React.lazy(() => import("./pages/AdminRoute"));

const App: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname === "/admin" || location.pathname.startsWith("/admin/");

  React.useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1);
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          const navbarHeight = window.innerWidth >= 1024 ? 125 : window.innerWidth >= 768 ? 100 : 80;
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - navbarHeight - 20;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  // The admin loads its own copy of the content; the public site gets it from SiteDataProvider.
  if (isAdmin) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/admin" element={<AdminRoute />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <SiteDataProvider>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/shop" element={<StorePage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </Suspense>
    </SiteDataProvider>
  );
};

export default App;
