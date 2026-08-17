import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { GalleryPage } from './pages/GalleryPage.jsx';
import { CreateGalleryModal } from './components/CreateGalleryModal.jsx';

import { PricingPage } from './pages/PricingPage.jsx';
import { ComingSoonPage } from './pages/ComingSoonPage.jsx';

export default function App() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar onCreateClick={() => setIsCreateModalOpen(true)} />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <Routes>
            <Route
              path="/"
              element={<HomePage onCreateClick={() => setIsCreateModalOpen(true)} />}
            />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/coming-soon" element={<ComingSoonPage />} />
            <Route path="/g/:code" element={<GalleryPage />} />
            <Route
              path="*"
              element={<HomePage onCreateClick={() => setIsCreateModalOpen(true)} />}
            />
          </Routes>
        </main>
        <Footer />
        <CreateGalleryModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </div>
    </Router>
  );
}
