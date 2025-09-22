
import React from 'react';
import Button from '../components/ui/Button';

interface PrivacyPolicyProps {
    onBack: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack }) => {
    return (
        <div className="max-w-4xl mx-auto p-8 bg-brand-purple rounded-xl shadow-2xl border border-gray-700 text-brand-silver-light">
            <h1 className="text-3xl font-bold text-brand-gold-light mb-6">Privacy Policy</h1>
            
            <div className="prose prose-invert max-w-none space-y-4 text-brand-silver">
                <p><strong>Last Updated: {new Date().toLocaleDateString('en-CA')}</strong></p>
                
                <h2 className="text-xl font-semibold text-brand-gold">1. Introduction</h2>
                <p>Welcome to Aurum AI. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our service.</p>
                
                <h2 className="text-xl font-semibold text-brand-gold">2. Information We Collect</h2>
                <p>We may collect personal information from you such as your name, mobile number, and email address when you register for an estimation or make an enquiry. We also collect details about the items you wish to sell, including images and physical characteristics.</p>

                <h2 className="text-xl font-semibold text-brand-gold">3. How We Use Your Information</h2>
                <p>We use the information we collect to:</p>
                <ul>
                    <li>Provide, operate, and maintain our services.</li>
                    <li>Process your transactions and manage your submissions.</li>
                    <li>Verify your identity using OTP.</li>
                    <li>Communicate with you, including for customer service and to provide you with updates and other information relating to the service.</li>
                    <li>For compliance purposes, including enforcing our Terms of Use, or other legal rights.</li>
                </ul>

                <h2 className="text-xl font-semibold text-brand-gold">4. Disclosure of Your Information</h2>
                <p>We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our service, so long as those parties agree to keep this information confidential.</p>
                
                <h2 className="text-xl font-semibold text-brand-gold">5. Data Security</h2>
                <p>We implement a variety of security measures to maintain the safety of your personal information. Your personal information is contained behind secured networks and is only accessible by a limited number of persons who have special access rights to such systems.</p>
                
                <h2 className="text-xl font-semibold text-brand-gold">6. Your Consent</h2>
                <p>By using our site, you consent to our web site privacy policy.</p>
            </div>
            
            <div className="mt-8 flex justify-center">
                <Button onClick={onBack}>Go Back</Button>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
