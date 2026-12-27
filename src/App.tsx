/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import type { PageRoute } from './types';
import { StoreProvider } from './context/StoreContext';
import { LanguageProvider } from './context/LanguageContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CropDetailsPage } from './pages/CropDetailsPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { AboutPage, ContactFarmerPage, ContactPage } from './pages/StaticPages';
import { AddCropPage, FarmerDashboard, FarmerProfilePage, ManageCropsPage } from './pages/FarmerDashboard';
import { BuyerDashboard } from './pages/BuyerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { MarketPricesPage } from './pages/MarketPricesPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { BuyCropPage } from './pages/BuyCropPage';

function AppRouter() {
  const [route, setRoute] = useState<PageRoute>({ name: 'home' });

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage navigate={setRoute} />;
      case 'about':
        return <AboutPage navigate={setRoute} />;
      case 'register':
        return (
          <RegisterPage
            key={route.role}
            initialRole={route.role}
            returnTo={route.returnTo}
            navigate={setRoute}
          />
        );
      case 'login':
        return (
          <LoginPage
            key={`${route.role ?? 'any'}-${route.prefillEmail ?? ''}`}
            initialRole={route.role}
            prefillEmail={route.prefillEmail}
            returnTo={route.returnTo}
            navigate={setRoute}
          />
        );
      case 'explore':
        return (
          <ExplorePage
            key={`${route.category ?? 'all'}-${route.tab ?? 'crops'}`}
            initialCategory={route.category}
            initialTab={route.tab}
            navigate={setRoute}
          />
        );
      case 'crop_details':
        return <CropDetailsPage cropId={route.cropId} navigate={setRoute} />;
      case 'buy_crop':
        return <BuyCropPage cropId={route.cropId} navigate={setRoute} />;
      case 'contact_farmer':
        return <ContactFarmerPage cropId={route.cropId} navigate={setRoute} />;
      case 'market_prices':
        return <MarketPricesPage navigate={setRoute} />;
      case 'analysis':
        return <AnalysisPage />;
      case 'contact':
        return <ContactPage />;
      case 'farmer_dashboard':
        return <FarmerDashboard navigate={setRoute} />;
      case 'add_crop':
        return <AddCropPage key={route.editCropId ?? 'new'} editCropId={route.editCropId} navigate={setRoute} />;
      case 'manage_crops':
        return <ManageCropsPage navigate={setRoute} />;
      case 'farmer_profile':
        return <FarmerProfilePage navigate={setRoute} />;
      case 'buyer_dashboard':
        return <BuyerDashboard navigate={setRoute} />;
      case 'admin_dashboard':
        return <AdminDashboard navigate={setRoute} />;
      default:
        return <HomePage navigate={setRoute} />;
    }
  };

  return (
    <Layout route={route} navigate={setRoute}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </LanguageProvider>
  );
}
