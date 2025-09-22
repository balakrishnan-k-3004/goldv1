import React from 'react';
import { Submission, MetalType } from '../types';
import AurumAILogo from './icons/AurumAILogo';

interface PrintableViewProps {
  submission: Submission;
}

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-200">
        <span className="font-semibold text-gray-600">{label}:</span>
        <span className="text-gray-900 text-right">{value}</span>
    </div>
);

const PrintableView: React.FC<PrintableViewProps> = ({ submission }) => {
  return (
    <div className="p-8 font-sans text-sm bg-white text-black">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-black">
        <div className="flex items-center gap-4">
            <AurumAILogo className="h-12 w-12" />
            <div>
                <h1 className="text-3xl font-bold">Aurum AI</h1>
                <p className="text-gray-600">Jewelry Purchase Agreement & Receipt</p>
            </div>
        </div>
        <div className="text-right text-xs">
            <p><strong>Submission ID:</strong> {submission.id}</p>
            <p><strong>Date:</strong> {new Date().toLocaleDateString('en-IN')}</p>
        </div>
      </div>

      {/* Seller and Item Details */}
      <div className="grid grid-cols-2 gap-12 mt-8">
        <div>
            <h2 className="text-lg font-bold mb-2 border-b border-gray-300 pb-1">Seller Information</h2>
            <DetailRow label="Name" value={submission.sellerDetails.name} />
            <DetailRow label="Mobile" value={submission.sellerDetails.mobile} />
            <DetailRow label="Email" value={submission.sellerDetails.email || 'N/A'} />
        </div>
        <div>
            <h2 className="text-lg font-bold mb-2 border-b border-gray-300 pb-1">Item Details</h2>
            <DetailRow label="Metal Type" value={submission.itemDetails.metalType} />
            {submission.itemDetails.metalType === MetalType.GOLD && (
                <DetailRow label="Purity" value={`${submission.itemDetails.purity}K`} />
            )}
            <DetailRow label="Weight (Gross)" value={`${submission.itemDetails.weight}g`} />
            <DetailRow label="Stones Count" value={submission.itemDetails.stones} />
        </div>
      </div>

      {/* Estimation */}
      <div className="mt-8">
        <h2 className="text-lg font-bold mb-2 border-b border-gray-300 pb-1">Estimated Value</h2>
        <div className="bg-gray-100 p-4 rounded-md text-center">
            <p className="text-gray-700">Based on the provided details and market rates on {submission.estimation.timestamp}, the estimated value is:</p>
            <p className="text-2xl font-bold my-2">
                ₹{submission.estimation.min.toLocaleString('en-IN')} – ₹{submission.estimation.max.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-500">*This is a preliminary estimate and not a final purchase offer. The final price is subject to physical verification of the item's purity and weight.</p>
        </div>
      </div>
      
      {/* Agreement Text */}
      <div className="mt-8 text-xs text-gray-600">
        <h3 className="font-bold text-sm text-black mb-1">Terms & Conditions</h3>
        <p>
          I, <strong>{submission.sellerDetails.name}</strong>, hereby declare that I am the rightful owner of the jewelry item described above and have the legal authority to sell it. I confirm that all information provided regarding the item is accurate to the best of my knowledge. I understand that the value shown is a non-binding estimate, and I agree to the final valuation determined by Aurum AI after a thorough physical inspection. By signing below, I acknowledge and agree to these terms.
        </p>
      </div>

      {/* Signature Section */}
      <div className="mt-16 grid grid-cols-2 gap-16 pt-8">
        <div>
          <div className="border-t-2 border-black pt-2">Customer Signature</div>
        </div>
        <div>
          <div className="border-t-2 border-black pt-2">Aurum AI Representative Signature</div>
        </div>
      </div>
    </div>
  );
};

export default PrintableView;