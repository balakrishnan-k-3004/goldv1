
import React from 'react';
import Button from '../components/ui/Button';

interface TermsOfUseProps {
    onBack: () => void;
}

const TermsOfUse: React.FC<TermsOfUseProps> = ({ onBack }) => {
    return (
        <div className="max-w-4xl mx-auto p-8 bg-brand-purple rounded-xl shadow-2xl border border-gray-700 text-brand-silver-light">
            <h1 className="text-3xl font-bold text-brand-gold-light mb-6">Terms of Use</h1>

            <div className="prose prose-invert max-w-none space-y-4 text-brand-silver">
                <p><strong>Last Updated: {new Date().toLocaleDateString('en-CA')}</strong></p>

                <h2 className="text-xl font-semibold text-brand-gold">1. Agreement to Terms</h2>
                <p>By accessing or using our services, you agree to be bound by these Terms of Use. If you disagree with any part of the terms, then you may not access the service.</p>

                <h2 className="text-xl font-semibold text-brand-gold">2. Service Description</h2>
                <p>Aurum AI provides a platform for users to get an estimated value for their old gold and silver jewelry. The estimation provided is based on user-input data and AI analysis of images, and is not a binding offer to purchase. A final offer will only be made after physical inspection and verification by our team.</p>

                <h2 className="text-xl font-semibold text-brand-gold">3. User Responsibilities</h2>
                <p>You agree to provide accurate, current, and complete information about yourself and your items. You must be the legal owner of any items you submit for estimation or sale. You are responsible for the legality, reliability, and appropriateness of the information you provide.</p>

                <h2 className="text-xl font-semibold text-brand-gold">4. AI Analysis</h2>
                <p>The AI analysis is an automated tool and provides a confidence score based on visual data. It is intended as a preliminary check and is not a substitute for professional appraisal. Aurum AI is not liable for any discrepancies between the AI analysis and the results of a physical inspection.</p>

                <h2 className="text-xl font-semibold text-brand-gold">5. Limitation of Liability</h2>
                <p>In no event shall Aurum AI, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the service.</p>

                <h2 className="text-xl font-semibold text-brand-gold">6. Governing Law</h2>
                <p>These Terms shall be governed and construed in accordance with the laws of India, without regard to its conflict of law provisions.</p>
            </div>

            <div className="mt-8 flex justify-center">
                <Button onClick={onBack}>Go Back</Button>
            </div>
        </div>
    );
};

export default TermsOfUse;
