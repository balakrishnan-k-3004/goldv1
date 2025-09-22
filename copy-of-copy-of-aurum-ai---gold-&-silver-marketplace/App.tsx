
import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import SellerFlow from './views/SellerFlow';
import BuyerMarketplace from './views/BuyerMarketplace';
import AdminDashboard from './views/AdminDashboard';
import PrivacyPolicy from './views/PrivacyPolicy';
import TermsOfUse from './views/TermsOfUse';
import { View, Submission, Enquiry } from './types';
import { mockSubmissions } from './constants';
import { LocaleProvider } from './hooks/useLocale';


const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('seller');
  const [previousView, setPreviousView] = useState<View>('seller');
  const [submissions, setSubmissions] = useState<Submission[]>(mockSubmissions);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  const navigate = (view: View) => {
    // If navigating to a policy/terms page, store the current view to enable "back" functionality.
    if (view === 'privacy' || view === 'terms') {
      setPreviousView(currentView);
    }
    setCurrentView(view);
  };

  const renderView = () => {
    switch (currentView) {
      case 'seller':
        return <SellerFlow navigate={navigate} />;
      case 'buyer':
        return <BuyerMarketplace 
                  items={submissions.filter(s => s.status === 'Published' && s.publishedPrice)}
                  onEnquire={(enquiry) => setEnquiries(prev => [enquiry, ...prev])}
                />;
      case 'admin':
        return <AdminDashboard 
                  submissions={submissions}
                  setSubmissions={setSubmissions}
                  enquiries={enquiries}
                  setEnquiries={setEnquiries}
                />;
      case 'privacy':
        return <PrivacyPolicy onBack={() => setCurrentView(previousView)} />;
      case 'terms':
        return <TermsOfUse onBack={() => setCurrentView(previousView)} />;
      default:
        return <SellerFlow navigate={navigate} />;
    }
  };

  return (
    <LocaleProvider>
        <div className="min-h-screen bg-brand-dark text-brand-silver-light font-sans flex flex-col">
        <Header currentView={currentView} navigate={navigate} />
        <main className="p-4 sm:p-6 md:p-8 flex-grow">
            {renderView()}
        </main>
        <Footer navigate={navigate} />
        </div>
    </LocaleProvider>
  );
};

export default App;
