import React, { useState, Fragment, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import { Submission, SubmissionStatus, MetalType, AiMaterial, Enquiry, BuyerDetails, ItemDetails, SellerDetails, Estimation, EnquiryStatus, KycDetails } from '../types';
import { MARKET_RATES, TAMIL_NADU_CITIES, DEFAULT_LOCATION } from '../constants';
import WhatsAppIcon from '../components/icons/WhatsAppIcon';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';
import XCircleIcon from '../components/icons/XCircleIcon';
import ExportDropdown from '../components/ui/ExportDropdown';
import PrintableView from '../components/PrintableView';
import { useLocale } from '../hooks/useLocale';
import IdCardIcon from '../components/icons/IdCardIcon';
import PrintIcon from '../components/icons/PrintIcon';
import PencilIcon from '../components/icons/PencilIcon';
import UserIcon from '../components/icons/UserIcon';
import PhoneIcon from '../components/icons/PhoneIcon';
import EmailIcon from '../components/icons/EmailIcon';
import LocationIcon from '../components/icons/LocationIcon';
import GemIcon from '../components/icons/GemIcon';
import KaratIcon from '../components/icons/KaratIcon';
import WeightIcon from '../components/icons/WeightIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import UploadCloudIcon from '../components/icons/UploadCloudIcon';


interface AdminDashboardProps {
    submissions: Submission[];
    setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
    enquiries: Enquiry[];
    setEnquiries: React.Dispatch<React.SetStateAction<Enquiry[]>>;
}

const statusColors: Record<SubmissionStatus, string> = {
    New: 'bg-blue-500/20 text-blue-300',
    'Pending Admin Review': 'bg-gray-500/20 text-gray-300',
    Approved: 'bg-green-500/20 text-green-300',
    Rejected: 'bg-red-500/20 text-red-300',
    'KYC Requested': 'bg-yellow-500/20 text-yellow-300',
    'KYC Verified': 'bg-teal-500/20 text-teal-300',
    Published: 'bg-brand-gold/20 text-brand-gold-light',
    Sold: 'bg-purple-500/20 text-purple-300'
};

const enquiryStatusColors: Record<EnquiryStatus, string> = {
    New: 'bg-blue-500/20 text-blue-300',
    'Lead - Unconfirmed': 'bg-gray-500/20 text-gray-300',
    Contacted: 'bg-yellow-500/20 text-yellow-300',
    Negotiating: 'bg-orange-500/20 text-orange-300',
    'Closed - Won': 'bg-green-500/20 text-green-300',
    'Closed - Lost': 'bg-red-500/20 text-red-300',
};

const enquiryStatusValues: EnquiryStatus[] = ['New', 'Contacted', 'Negotiating', 'Closed - Won', 'Closed - Lost'];

type AdminTab = 'dashboard' | 'submissions' | 'enquiries';

const KpiCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="bg-brand-dark p-6 rounded-lg flex items-center gap-4 border border-gray-700">
        <div className="bg-brand-purple p-3 rounded-full">{icon}</div>
        <div>
            <div className="text-3xl font-bold text-white">{value}</div>
            <div className="text-sm text-brand-silver">{title}</div>
        </div>
    </div>
);

const ConfirmationDetail: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-700/50">
        <span className="text-sm text-brand-silver">{label}:</span>
        <span className="text-sm font-semibold text-white text-right">{value || 'N/A'}</span>
    </div>
);

const EditEnquiryModalContent: React.FC<{
    enquiry: Enquiry;
    onSave: (enquiryId: string, updatedData: { buyerDetails: BuyerDetails; notes?: string }) => void;
    onCancel: () => void;
}> = ({ enquiry, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        buyerDetails: { ...enquiry.buyerDetails },
        notes: enquiry.notes || ''
    });
    const { t } = useLocale();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const keys = name.split('.');

        if (keys.length === 2 && keys[0] === 'buyerDetails') {
            const detailKey = keys[1] as keyof BuyerDetails;
            setFormData(prev => ({
                ...prev,
                buyerDetails: { ...prev.buyerDetails, [detailKey]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(enquiry.id, formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input label={t('fullName')} name="buyerDetails.name" value={formData.buyerDetails.name} onChange={handleChange} required icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
            <Input label={t('mobileNumber')} name="buyerDetails.mobile" value={formData.buyerDetails.mobile} onChange={handleChange} required icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
            <Input label={t('emailOptional')} name="buyerDetails.email" value={formData.buyerDetails.email || ''} onChange={handleChange} icon={<EmailIcon className="h-5 w-5 text-gray-400" />} />
            <div>
                <label htmlFor="notes" className="block text-sm font-medium text-brand-silver">{t('internalNotes')}</label>
                <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={4}
                    className="mt-1 block w-full bg-brand-purple border border-brand-silver-dark rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-brand-gold focus:border-brand-gold sm:text-sm text-white px-4 py-2"
                />
            </div>
            <div className="pt-4 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
                <Button type="submit">{t('saveChanges')}</Button>
            </div>
        </form>
    );
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ submissions, setSubmissions, enquiries, setEnquiries }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [isKycModalOpen, setKycModalOpen] = useState(false);
  const [kycModalContent, setKycModalContent] = useState({ link: '', name: '', mobile: '' });
  const [kycLinkCopied, setKycLinkCopied] = useState(false);

  const [isSoldModalOpen, setSoldModalOpen] = useState(false);
  const [soldModalSubmission, setSoldModalSubmission] = useState<Submission | null>(null);

  const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
  const [isAddBuyerModalOpen, setAddBuyerModalOpen] = useState(false);

  const [editingSubmissionId, setEditingSubmissionId] = useState<string | null>(null);
  const [editableSubmissionData, setEditableSubmissionData] = useState<Submission | null>(null);

  const [editingEnquiry, setEditingEnquiry] = useState<Enquiry | null>(null);

  const [submissionToPrint, setSubmissionToPrint] = useState<Submission | null>(null);
  const { t } = useLocale();

  useEffect(() => {
    if (submissionToPrint) {
      const handleAfterPrint = () => {
        // Reset state after the print dialog is closed
        setSubmissionToPrint(null);
        window.removeEventListener('afterprint', handleAfterPrint);
      };

      window.addEventListener('afterprint', handleAfterPrint);
      
      // Use a short timeout to ensure the printable content renders in the portal
      // before window.print() is called.
      const timer = setTimeout(() => {
        window.print();
      }, 100);

      // Cleanup function in case the component unmounts before printing is complete
      return () => {
        clearTimeout(timer);
        window.removeEventListener('afterprint', handleAfterPrint);
      };
    }
  }, [submissionToPrint]);


  const handleUpdateStatus = (id: string, status: SubmissionStatus) => {
    setSubmissions(subs => subs.map(s => s.id === id ? { ...s, status } : s));
    if (status !== 'Pending Admin Review' && status !== 'New') {
        alert(`Status updated to ${status}. A WhatsApp notification has been simulated.`);
    }
  };
  
  const handleRequestKyc = (submission: Submission) => {
      const kycLink = `/kyc/initiate?subId=${submission.id}&token=${Math.random().toString(36).substring(2)}`;
      setSubmissions(subs => subs.map(s => s.id === submission.id ? {...s, status: 'KYC Requested', kycLink } : s));
      setKycModalContent({ link: kycLink, name: submission.sellerDetails.name, mobile: submission.sellerDetails.mobile });
      setKycModalOpen(true);
  }
  
  const handleCopyKycLink = (link: string) => {
    navigator.clipboard.writeText(window.location.origin + link).then(() => {
        setKycLinkCopied(true);
        setTimeout(() => setKycLinkCopied(false), 2000);
    }).catch(err => {
        console.error("Failed to copy KYC link: ", err);
        alert("Failed to copy link.");
    });
  };

  const handleMarkKycVerified = (submission: Submission) => {
      const mockKycDetails: KycDetails = {
          panNumber: 'CYX*****8P',
          aadhaarNumber: '**** **** **56',
          bankAccount: {
              accountHolderName: submission.sellerDetails.name,
              accountNumber: '**** **** 1234',
              ifscCode: 'ICIC0001234',
              bankName: 'ICICI Bank',
          }
      };
      
    setSubmissions(subs => subs.map(s => s.id === submission.id ? { ...s, status: 'KYC Verified', isKycVerified: true, kycDetails: mockKycDetails } : s));
    alert(`KYC marked as verified. A WhatsApp notification has been simulated.`);
  }

  const handleOpenSoldModal = (submission: Submission) => {
      setSoldModalSubmission(submission);
      setSoldModalOpen(true);
  }

  const handleMarkAsSold = (buyerDetails: BuyerDetails, finalPrice: number) => {
      if (!soldModalSubmission) return;
      setSubmissions(subs => subs.map(s => s.id === soldModalSubmission.id ? { ...s, status: 'Sold', soldTo: buyerDetails, finalSalePrice: finalPrice } : s));
      setSoldModalOpen(false);
      setSoldModalSubmission(null);
      alert(`Item marked as sold. A WhatsApp notification has been simulated for seller and buyer.`);
  }

  const handleAddNewSubmission = (itemDetails: ItemDetails, sellerDetails: SellerDetails) => {
      const rates = MARKET_RATES[itemDetails.location];
      const marketRate = itemDetails.metalType === MetalType.GOLD ? rates.gold : rates.silver;
      const netRate = marketRate * 0.95;
      const effectiveWeight = itemDetails.weight - (itemDetails.stones * 0.001);
      const purityFactor = itemDetails.metalType === MetalType.GOLD ? (itemDetails.purity / 24) : 1;
      const baseEstimate = netRate * purityFactor * effectiveWeight;
      const estimation: Estimation = {
          min: Math.round(baseEstimate * 0.90),
          max: Math.round(baseEstimate * 0.95),
          timestamp: new Date().toLocaleString(),
      };

      const newSubmission: Submission = {
          id: `sub_${new Date().getTime()}`,
          sellerDetails,
          itemDetails,
          aiResult: { material: AiMaterial.GOLD, confidence: 0 },
          estimation,
          status: 'Pending Admin Review',
          imageUrl: `https://images.unsplash.com/photo-1611652032997-5a82a7924d64?q=80&w=800&auto=format&fit=crop`,
          internalNotes: 'Item added manually by admin. Awaiting confirmation.',
      };
      setSubmissions(prev => [newSubmission, ...prev]);
  };

    const handleEnquiryStatusChange = (id: string, status: EnquiryStatus) => {
        setEnquiries(enqs => enqs.map(e => e.id === id ? { ...e, status } : e));
    };
    
    const handleSaveEnquiryChanges = (enquiryId: string, updatedData: { buyerDetails: BuyerDetails; notes?: string }) => {
        setEnquiries(prev => prev.map(enq => 
            enq.id === enquiryId ? { ...enq, buyerDetails: updatedData.buyerDetails, notes: updatedData.notes } : enq
        ));
        setEditingEnquiry(null);
    };

    const handleStartEditing = (submission: Submission) => {
        setEditingSubmissionId(submission.id);
        setEditableSubmissionData(JSON.parse(JSON.stringify(submission)));
    };

    const handleCancelEditing = () => {
        setEditingSubmissionId(null);
        setEditableSubmissionData(null);
    };

    const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (!editableSubmissionData) return;
        const keys = name.split('.');
        const isNumeric = ['purity', 'weight', 'stones', 'publishedPrice'].includes(keys[keys.length - 1]);
        const parsedValue = isNumeric ? parseFloat(value) || 0 : value;

        setEditableSubmissionData(prev => {
            if (!prev) return null;
            const newState = JSON.parse(JSON.stringify(prev));
            if (keys.length === 2) {
                (newState as any)[keys[0]][keys[1]] = parsedValue;
            } else {
                (newState as any)[keys[0]] = parsedValue;
            }
            return newState;
        });
    };
    
    const handleImageEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const newImageUrl = URL.createObjectURL(file);
            setEditableSubmissionData(prev => {
                if (!prev) return null;
                return { ...prev, imageUrl: newImageUrl };
            });
            // Revoke the old object URL if it exists to prevent memory leaks
            if (editableSubmissionData?.imageUrl.startsWith('blob:')) {
                URL.revokeObjectURL(editableSubmissionData.imageUrl);
            }
        }
    };


    const handleSaveChanges = () => {
        if (!editingSubmissionId || !editableSubmissionData) return;
        setSubmissions(subs => subs.map(s => (s.id === editingSubmissionId ? editableSubmissionData : s)));
        handleCancelEditing();
    };

  
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-brand-purple p-8 rounded-lg shadow-2xl border border-gray-700">
          <h2 className="text-2xl font-bold text-brand-gold text-center mb-6">{t('adminLogin')}</h2>
          <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setIsLoggedIn(true); }}>
            <Input label="Username" id="username" type="text" defaultValue="admin" icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
            <Input label="Password" id="password" type="password" defaultValue="password" />
            <Button type="submit" className="w-full">
              Sign In
            </Button>
          </form>
        </div>
      </div>
    );
  }
  
  const renderDashboard = () => {
    const kpiData = {
        newSubmissions: submissions.filter(s => s.status === 'New').length,
        pendingKyc: submissions.filter(s => s.status === 'KYC Requested').length,
        inMarketplace: submissions.filter(s => s.status === 'Published').length,
        totalEnquiries: enquiries.length,
    };

    return (
        <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title={t('newSubmissions')} value={kpiData.newSubmissions} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-gold-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v11.494m-5.747-5.747h11.494" /></svg>} />
                <KpiCard title={t('pendingKyc')} value={kpiData.pendingKyc} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-gold-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002 2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 012-2h4a2 2 0 012 2v1m-6.707 5.293a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 15.414V18h2.586l3.293-3.293a1 1 0 000-1.414l-3-3z" /></svg>} />
                <KpiCard title={t('itemsInMarketplace')} value={kpiData.inMarketplace} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-gold-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>} />
                <KpiCard title={t('totalBuyerEnquiries')} value={kpiData.totalEnquiries} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-gold-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>} />
            </div>
             <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <Button onClick={() => setAddItemModalOpen(true)} variant="primary">{t('addNewSellItem')}</Button>
                <Button onClick={() => setAddBuyerModalOpen(true)} variant="secondary">{t('addNewBuyerLead')}</Button>
            </div>
        </div>
    );
  }
  
  const renderSubmissions = () => (
    <div>
        <div className="p-4 flex justify-between items-center bg-brand-dark/30">
            <h3 className="text-xl font-semibold text-brand-silver-light">{t('allSubmissions', { count: submissions.length })}</h3>
            <ExportDropdown type="submissions" data={submissions} />
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-brand-dark">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('seller')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('itemDetails')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('aiCheck')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('estimateMin')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('status')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('actions')}</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {submissions.map(sub => (
                        <Fragment key={sub.id}>
                            <tr className="hover:bg-brand-dark/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                    {sub.sellerDetails.name}
                                    {sub.isKycVerified && <span className="ml-2 text-xs text-teal-300 bg-teal-500/20 px-2 py-0.5 rounded-full">{t('verified')}</span>}
                                    <div className="text-xs text-brand-silver">{sub.sellerDetails.mobile}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-silver-light">
                                    {`${sub.itemDetails.purity}K ${t(sub.itemDetails.metalType.toLowerCase() as 'gold' | 'silver')}`} <span className="text-xs text-gray-400">({sub.itemDetails.weight}g)</span>
                                    <div className="text-xs text-gray-500">{sub.itemDetails.location}</div>
                                </td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${sub.aiResult.material === AiMaterial.FAKE ? 'text-red-400' : 'text-green-400'}`}>{sub.aiResult.confidence > 0 ? sub.aiResult.material : 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-silver-light">₹{sub.estimation.min.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[sub.status]}`}>{sub.status}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => setExpandedId(expandedId === sub.id ? null : sub.id)} className="text-brand-gold-light hover:text-brand-gold mr-4">
                                        {expandedId === sub.id ? t('hide') : t('details')}
                                    </button>
                                    {sub.status === 'Pending Admin Review' && (
                                        <button onClick={() => handleUpdateStatus(sub.id, 'New')} className="text-green-400 hover:text-green-300 font-semibold">
                                            {t('confirm')}
                                        </button>
                                    )}
                                </td>
                            </tr>
                            {expandedId === sub.id && <RenderDetails submission={sub} />}
                        </Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );

  const renderEnquiries = () => (
    <div>
        <div className="p-4 flex justify-between items-center bg-brand-dark/30">
            <h3 className="text-xl font-semibold text-brand-silver-light">{t('allEnquiriesLeads', { count: enquiries.length })}</h3>
            <ExportDropdown type="enquiries" data={enquiries} />
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-brand-dark">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('buyerDetails')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('interestedIn')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('itemPrice')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('enquiryDate')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('status')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-brand-silver uppercase tracking-wider">{t('actions')}</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {enquiries.length > 0 ? enquiries.map(enq => (
                        <tr key={enq.id} className="hover:bg-brand-dark/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                <div>{enq.buyerDetails.name}</div>
                                <div className="text-xs text-brand-silver">{enq.buyerDetails.mobile}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-silver-light">
                                {enq.item ? `${enq.item.itemDetails.purity}K ${t(enq.item.itemDetails.metalType.toLowerCase() as 'gold' | 'silver')} (${enq.item.itemDetails.weight}g)` : <span className="italic text-gray-400">{t('generalLead')}</span>}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-gold-light">{enq.item ? `₹${enq.item.publishedPrice?.toLocaleString('en-IN')}` : 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-silver-light">{enq.timestamp}</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${enquiryStatusColors[enq.status]}`}>
                                    {enq.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex items-center gap-2">
                                {enq.status === 'Lead - Unconfirmed' ? (
                                    <button
                                        onClick={() => handleEnquiryStatusChange(enq.id, 'New')}
                                        className="text-green-400 hover:text-green-300 font-semibold"
                                    >
                                        {t('confirm')}
                                    </button>
                                ) : (
                                    <select
                                        value={enq.status}
                                        onChange={(e) => handleEnquiryStatusChange(enq.id, e.target.value as EnquiryStatus)}
                                        className={`w-full text-center px-2 py-1 text-xs leading-5 font-semibold rounded-md border-0 focus:ring-2 focus:ring-brand-gold focus:outline-none appearance-none ${enquiryStatusColors[enq.status]}`}
                                    >
                                        {enquiryStatusValues.map(status => (
                                            <option key={status} value={status} className="bg-brand-dark text-white">{status}</option>
                                        ))}
                                    </select>
                                )}
                                <button onClick={() => setEditingEnquiry(enq)} className="text-brand-gold-light hover:text-brand-gold text-xs font-semibold p-1 bg-brand-dark/50 rounded">{t('edit')}</button>
                                </div>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={6} className="text-center py-10 text-brand-silver-dark">{t('noEnquiries')}</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
  
  const RenderDetails: React.FC<{ submission: Submission }> = ({ submission }) => {
    
    const handleSetMarketPrice = () => {
        if (!editableSubmissionData) return;
        const { itemDetails } = editableSubmissionData;
        const rates = MARKET_RATES[itemDetails.location];
        if (!rates) {
            alert(`Market rates for ${itemDetails.location} are not available.`);
            return;
        }

        const marketRate = itemDetails.metalType === MetalType.GOLD ? rates.gold : rates.silver;
        const effectiveWeight = itemDetails.weight - (itemDetails.stones * 0.001);
        const purityFactor = itemDetails.metalType === MetalType.GOLD ? (itemDetails.purity / 24) : 1;
        
        const baseMarketValue = marketRate * purityFactor * effectiveWeight;
        const suggestedPrice = Math.round(baseMarketValue * 1.02);

        setEditableSubmissionData(prev => prev ? { ...prev, publishedPrice: suggestedPrice } : null);
    };

    const isEditing = editingSubmissionId === submission.id;

    return (
        <tr>
            <td colSpan={6} className="p-0 bg-brand-dark">
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                        <h4 className="font-semibold text-brand-gold-light">{t('itemImageAi')}</h4>
                         <div className="relative">
                            <img 
                                src={isEditing && editableSubmissionData ? editableSubmissionData.imageUrl : submission.imageUrl} 
                                alt="Jewelry" 
                                className="rounded-lg border-2 border-gray-600 w-full object-cover aspect-square" 
                            />
                            {isEditing && (
                                <label htmlFor={`image-upload-${submission.id}`} className="absolute bottom-2 right-2 bg-brand-dark bg-opacity-75 text-white p-2 rounded-full cursor-pointer hover:bg-opacity-100 transition" title="Change Image">
                                    <UploadCloudIcon className="h-5 w-5" />
                                    <input
                                        id={`image-upload-${submission.id}`}
                                        type="file"
                                        className="sr-only"
                                        accept="image/*"
                                        onChange={handleImageEditChange}
                                    />
                                </label>
                            )}
                        </div>
                        <div className="text-sm p-3 bg-brand-purple rounded-md">
                            <p><strong>AI Material:</strong> <span className={submission.aiResult.material === AiMaterial.FAKE ? 'text-red-400' : 'text-green-400'}>{submission.aiResult.confidence > 0 ? submission.aiResult.material : 'Not analyzed'}</span></p>
                            <p><strong>AI Confidence:</strong> {submission.aiResult.confidence > 0 ? submission.aiResult.confidence.toFixed(1) + '%' : 'N/A'}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-semibold text-brand-gold-light">{t('sellerAndItemDetails')}</h4>
                        <div className="text-sm space-y-2 p-3 bg-brand-purple rounded-md">
                             {isEditing && editableSubmissionData ? (
                                <div className="space-y-4">
                                    <Input label={t('seller')} name="sellerDetails.name" value={editableSubmissionData.sellerDetails.name} onChange={handleEditChange} icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
                                    <Input label={t('mobileNumber')} name="sellerDetails.mobile" value={editableSubmissionData.sellerDetails.mobile} onChange={handleEditChange} icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
                                    <Input label={t('email')} name="sellerDetails.email" value={editableSubmissionData.sellerDetails.email || ''} onChange={handleEditChange} icon={<EmailIcon className="h-5 w-5 text-gray-400" />} />
                                </div>
                             ) : (
                                <>
                                <p><strong>{t('seller')}:</strong> {submission.sellerDetails.name} ({submission.sellerDetails.mobile})</p>
                                <p><strong>{t('email')}:</strong> {submission.sellerDetails.email || 'N/A'}</p>
                                </>
                             )}
                            <hr className="border-gray-600 my-1" />
                            {isEditing && editableSubmissionData ? (
                                <div className="space-y-4 pt-2">
                                     <Select label={t('location')} name="itemDetails.location" value={editableSubmissionData.itemDetails.location} onChange={handleEditChange} icon={<LocationIcon className="h-5 w-5 text-gray-400" />}>
                                        {TAMIL_NADU_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                                    </Select>
                                    <Select label={t('metalType')} name="itemDetails.metalType" value={editableSubmissionData.itemDetails.metalType} onChange={handleEditChange} icon={<GemIcon className="h-5 w-5 text-gray-400" />}>
                                        <option value={MetalType.GOLD}>{t('gold')}</option>
                                        <option value={MetalType.SILVER}>{t('silver')}</option>
                                    </Select>
                                    {editableSubmissionData.itemDetails.metalType === MetalType.GOLD && (
                                        <Select label={t('purityKarat')} name="itemDetails.purity" value={editableSubmissionData.itemDetails.purity} onChange={handleEditChange} icon={<KaratIcon className="h-5 w-5 text-gray-400" />}>
                                            <option value={24}>24K</option><option value={22}>22K</option><option value={18}>18K</option><option value={14}>14K</option>
                                        </Select>
                                    )}
                                    <Input label={`${t('weight')} (g)`} name="itemDetails.weight" type="number" step="0.1" value={editableSubmissionData.itemDetails.weight} onChange={handleEditChange} icon={<WeightIcon className="h-5 w-5 text-gray-400" />} />
                                    <Input label={t('numStones')} name="itemDetails.stones" type="number" value={editableSubmissionData.itemDetails.stones} onChange={handleEditChange} icon={<GemIcon className="h-5 w-5 text-gray-400" />} />
                                </div>
                            ) : (
                                <>
                                    <p><strong>{t('location')}:</strong> {submission.itemDetails.location}</p>
                                    <p><strong>{t('metal')}:</strong> {t(submission.itemDetails.metalType.toLowerCase() as 'gold' | 'silver')}</p>
                                    <p><strong>{t('purity')}:</strong> {submission.itemDetails.metalType === MetalType.GOLD ? `${submission.itemDetails.purity}K` : 'N/A'}</p>
                                    <p><strong>{t('weight')}:</strong> {submission.itemDetails.weight}g</p>
                                    <p><strong>{t('stones')}:</strong> {submission.itemDetails.stones}</p>
                                </>
                            )}
                        </div>
                        <div className="text-sm p-3 bg-brand-purple rounded-md">
                            <p><strong>{t('estimate')}:</strong> ₹{submission.estimation.min.toLocaleString()} – ₹{submission.estimation.max.toLocaleString()}</p>
                            <p className="text-xs text-gray-400">{t('asOf', { timestamp: submission.estimation.timestamp })}</p>
                        </div>
                        {submission.isKycVerified && submission.kycDetails && !isEditing && (
                            <div className="text-sm p-3 bg-brand-purple rounded-md border border-teal-500/50">
                                <h5 className="font-semibold text-teal-300 mb-2">{t('verifiedKycDetails')}</h5>
                                <p><strong>{t('pan')}:</strong> {submission.kycDetails.panNumber}</p>
                                <p><strong>{t('aadhaar')}:</strong> {submission.kycDetails.aadhaarNumber}</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4 flex flex-col">
                        <h4 className="font-semibold text-brand-gold-light">{t('internalNotes')}</h4>
                        {isEditing && editableSubmissionData ? (
                             <textarea 
                                name="internalNotes"
                                className="w-full bg-brand-purple border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-brand-gold focus:border-brand-gold sm:text-sm text-white px-4 py-2 flex-grow"
                                placeholder="Add call notes or internal remarks here..."
                                value={editableSubmissionData.internalNotes}
                                onChange={handleEditChange}
                            />
                        ) : (
                            <textarea 
                                readOnly
                                className="w-full bg-brand-dark border-gray-700 rounded-md shadow-sm sm:text-sm text-brand-silver-light px-4 py-2 flex-grow"
                                value={submission.internalNotes}
                            />
                        )}
                         
                        {(submission.status === 'Approved' || submission.status === 'Published' || submission.status === 'KYC Verified' || submission.status === 'Sold') && (
                             <div className="p-3 bg-brand-purple rounded-md">
                                <h4 className="font-semibold text-brand-gold-light mb-2">{t('marketplacePricing')}</h4>
                                {isEditing && editableSubmissionData ? (
                                    <>
                                        <Input label={t('publishedPrice')} name="publishedPrice" type="number" value={editableSubmissionData.publishedPrice || ''} onChange={handleEditChange} icon={<RupeeIcon className="h-5 w-5 text-gray-400" />} />
                                        <Button variant="secondary" onClick={handleSetMarketPrice} className="text-xs !py-2 w-full mt-2">{t('setToMarket')}</Button>
                                    </>
                                ) : (
                                    <div>
                                        <label className="block text-sm font-medium text-brand-silver">{t('publishedPrice')}</label>
                                        <p className="text-white font-semibold text-lg mt-1">{submission.publishedPrice ? `₹${submission.publishedPrice.toLocaleString('en-IN')}` : t('notSet')}</p>
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="pt-4 border-t border-gray-700">
                            <h4 className="font-semibold text-brand-gold-light mb-2">{t('actions')}</h4>
                                {isEditing ? (
                                     <div className="flex flex-wrap gap-2">
                                        <Button onClick={handleSaveChanges} className="text-xs">{t('saveChanges')}</Button>
                                        <Button onClick={handleCancelEditing} variant="secondary" className="text-xs">{t('cancel')}</Button>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {submission.status === 'New' && <Button onClick={() => handleUpdateStatus(submission.id, 'Approved')} className="text-xs !bg-green-600 hover:!bg-green-500"><CheckCircleIcon className="h-4 w-4 mr-1.5" />{t('approve')}</Button>}
                                        {submission.status !== 'Rejected' && submission.status !== 'Sold' && <Button onClick={() => handleUpdateStatus(submission.id, 'Rejected')} className="text-xs !bg-red-600 hover:!bg-red-500"><XCircleIcon className="h-4 w-4 mr-1.5" />{t('reject')}</Button>}
                                        {submission.status === 'Approved' && <Button onClick={() => handleRequestKyc(submission)} className="text-xs !bg-yellow-600 hover:!bg-yellow-500"><IdCardIcon className="h-4 w-4 mr-1.5" />{t('requestKyc')}</Button>}
                                        {submission.status === 'KYC Requested' && <Button onClick={() => handleMarkKycVerified(submission)} className="text-xs !bg-teal-600 hover:!bg-teal-500"><CheckCircleIcon className="h-4 w-4 mr-1.5" />{t('markKycVerified')}</Button>}
                                        {(submission.status === 'KYC Verified') && <Button onClick={() => handleUpdateStatus(submission.id, 'Published')} className="text-xs" disabled={!submission.publishedPrice}>{t('publish')}</Button>}
                                        {submission.status === 'Published' && <Button onClick={() => handleOpenSoldModal(submission)} className="text-xs !bg-purple-600 hover:!bg-purple-500">{t('markAsSold')}</Button>}
                                        <Button onClick={() => handleStartEditing(submission)} variant="secondary" className="text-xs"><PencilIcon className="h-4 w-4 mr-1.5" />{t('edit')}</Button>
                                        <Button onClick={() => setSubmissionToPrint(submission)} variant="secondary" className="text-xs">
                                            <PrintIcon className="h-4 w-4 mr-1.5" />{t('printForSignature')}
                                        </Button>
                                        {submission.status === 'Sold' && <div className="text-sm text-purple-300 p-2 rounded-md bg-purple-500/20 w-full text-center">{t('soldTo', { name: submission.soldTo?.name || '', price: submission.finalSalePrice?.toLocaleString() || '' })}</div>}
                                    </div>
                                )}
                        </div>
                    </div>
                </div>
            </td>
        </tr>
      )
  };

  const SoldModalContent = () => {
    const [buyerName, setBuyerName] = useState('');
    const [buyerMobile, setBuyerMobile] = useState('');
    const [finalPrice, setFinalPrice] = useState(soldModalSubmission?.publishedPrice || 0);
    const [view, setView] = useState<'form' | 'confirm'>('form');

    const handleReviewSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (buyerName && buyerMobile && finalPrice > 0) {
            setView('confirm');
        }
    };

    const handleConfirmSale = () => {
        handleMarkAsSold({ name: buyerName, mobile: buyerMobile }, finalPrice);
    };

    if (view === 'confirm') {
        return (
            <div className="space-y-6">
                <div>
                    <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-2">Confirm Sale Details</h4>
                    <p className="text-sm text-brand-silver mt-2 mb-4">
                        Item: <strong className="text-white">{soldModalSubmission?.itemDetails.metalType} ({soldModalSubmission?.itemDetails.weight}g)</strong>
                    </p>
                    <div className="space-y-1 mt-2">
                        <ConfirmationDetail label="Buyer Name" value={buyerName} />
                        <ConfirmationDetail label="Buyer Mobile" value={buyerMobile} />
                        <ConfirmationDetail label="Final Sale Price" value={`₹${finalPrice.toLocaleString('en-IN')}`} />
                    </div>
                </div>
                <div className="pt-4 flex justify-between">
                    <Button variant="secondary" onClick={() => setView('form')}>Go Back & Edit</Button>
                    <Button onClick={handleConfirmSale}>Confirm & Finalize Sale</Button>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleReviewSubmit} className="space-y-4">
            <p className="text-sm text-brand-silver">
                Recording sale for: <strong className="text-white">{soldModalSubmission?.itemDetails.metalType} ({soldModalSubmission?.itemDetails.weight}g)</strong>
            </p>
            <Input label="Buyer's Full Name" type="text" value={buyerName} onChange={e => setBuyerName(e.target.value)} required icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
            <Input label="Buyer's Mobile Number" type="tel" value={buyerMobile} onChange={e => setBuyerMobile(e.target.value)} required icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
            <Input label="Final Sale Price (₹)" type="number" value={finalPrice} onChange={e => setFinalPrice(parseFloat(e.target.value) || 0)} required icon={<RupeeIcon className="h-5 w-5 text-gray-400" />} />
            <div className="pt-4 flex justify-end">
                <Button type="submit">Review Sale Details</Button>
            </div>
        </form>
    );
};
  
  const AddItemModalContent = () => {
      const [itemDetails, setItemDetails] = useState<ItemDetails>({ metalType: MetalType.GOLD, purity: 22, weight: 10, stones: 0, location: DEFAULT_LOCATION });
      const [sellerDetails, setSellerDetails] = useState<SellerDetails>({ name: '', mobile: '', email: ''});
      const [isSubmitted, setIsSubmitted] = useState(false);
      const [view, setView] = useState<'form' | 'confirm'>('form');

      const handleItemChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setItemDetails(prev => ({ ...prev, [name]: name === 'metalType' || name === 'location' ? value : parseFloat(value) || 0 }));
      };
      
      const handleSellerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          setSellerDetails(prev => ({...prev, [e.target.name]: e.target.value}));
      }

      const handleFormSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          setView('confirm');
      }

      const handleConfirmSubmit = () => {
          handleAddNewSubmission(itemDetails, sellerDetails);
          setIsSubmitted(true);
      }
      
      if (isSubmitted) {
          return (
              <div className="text-center p-4">
                  <CheckCircleIcon className="h-16 w-16 text-green-400 mx-auto" />
                  <h3 className="text-xl font-bold text-brand-gold-light mt-4">{t('submissionReceived')}</h3>
                  <p className="text-brand-silver mt-2">The new item from {sellerDetails.name} has been added to the submissions list.</p>
                  <Button onClick={() => setAddItemModalOpen(false)} className="mt-6 mx-auto">{t('close')}</Button>
              </div>
          );
      }

      if (view === 'confirm') {
          return (
              <div className="space-y-6">
                <div>
                    <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-2">{t('sellerInfo')}</h4>
                    <div className="space-y-1 mt-2">
                        <ConfirmationDetail label={t('fullName')} value={sellerDetails.name} />
                        <ConfirmationDetail label={t('mobileNumber')} value={sellerDetails.mobile} />
                        <ConfirmationDetail label={t('email')} value={sellerDetails.email} />
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-2">{t('itemDetails')}</h4>
                    <div className="space-y-1 mt-2">
                        <ConfirmationDetail label={t('location')} value={itemDetails.location} />
                        <ConfirmationDetail label={t('metal')} value={itemDetails.metalType} />
                        {itemDetails.metalType === MetalType.GOLD && <ConfirmationDetail label={t('purity')} value={`${itemDetails.purity}K`} />}
                        <ConfirmationDetail label={t('weight')} value={`${itemDetails.weight}g`} />
                        <ConfirmationDetail label={t('stones')} value={itemDetails.stones} />
                    </div>
                </div>
                <div className="pt-4 flex justify-between">
                    <Button variant="secondary" onClick={() => setView('form')}>{t('back')}</Button>
                    <Button onClick={handleConfirmSubmit}>{t('confirm')}</Button>
                </div>
            </div>
          )
      }

      return (
          <form onSubmit={handleFormSubmit} className="space-y-6">
              <div>
                  <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-1">{t('itemDetails')}</h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <Select label={t('location')} name="location" value={itemDetails.location} onChange={handleItemChange} icon={<LocationIcon className="h-5 w-5 text-gray-400" />}>
                        {TAMIL_NADU_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                    </Select>
                    <Select label={t('metalType')} name="metalType" value={itemDetails.metalType} onChange={handleItemChange} icon={<GemIcon className="h-5 w-5 text-gray-400" />}>
                        <option value={MetalType.GOLD}>{t('gold')}</option>
                        <option value={MetalType.SILVER}>{t('silver')}</option>
                    </Select>
                    {itemDetails.metalType === MetalType.GOLD && (
                         <Select label={t('purityKarat')} name="purity" value={itemDetails.purity} onChange={handleItemChange} icon={<KaratIcon className="h-5 w-5 text-gray-400" />}>
                            <option value={24}>24K</option><option value={22}>22K</option><option value={18}>18K</option><option value={14}>14K</option>
                        </Select>
                    )}
                    <Input label={`${t('weight')} (g)`} name="weight" type="number" value={itemDetails.weight} onChange={handleItemChange} required icon={<WeightIcon className="h-5 w-5 text-gray-400" />} />
                    <Input label={t('stones')} name="stones" type="number" value={itemDetails.stones} onChange={handleItemChange} icon={<GemIcon className="h-5 w-5 text-gray-400" />} />
                  </div>
              </div>
               <div>
                  {/* FIX: Use the correct translation key 'sellerInfo' instead of 'sellerDetails'. */}
                  <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-1">{t('sellerInfo')}</h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <Input label={t('fullName')} name="name" type="text" value={sellerDetails.name} onChange={handleSellerChange} required className="col-span-2" icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
                    <Input label={t('mobileNumber')} name="mobile" type="tel" value={sellerDetails.mobile} onChange={handleSellerChange} required icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
                    <Input label={t('emailOptional')} name="email" type="email" value={sellerDetails.email || ''} onChange={handleSellerChange} icon={<EmailIcon className="h-5 w-5 text-gray-400" />} />
                  </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button type="submit">Review Submission</Button>
            </div>
          </form>
      )
  };

  const AddBuyerModalContent: React.FC<{ setEnquiries: React.Dispatch<React.SetStateAction<Enquiry[]>>, setAddBuyerModalOpen: React.Dispatch<React.SetStateAction<boolean>> }> = ({ setEnquiries, setAddBuyerModalOpen }) => {
      const [buyerDetails, setBuyerDetails] = useState<BuyerDetails>({ name: '', mobile: '', email: '' });
      const [notes, setNotes] = useState('');
      const [isSubmitted, setIsSubmitted] = useState(false);
      const [view, setView] = useState<'form' | 'confirm'>('form');

      const handleFormSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          setView('confirm');
      }

      const handleConfirmSubmit = () => {
           const newLead: Enquiry = {
            id: `enq_lead_${new Date().getTime()}`,
            buyerDetails,
            item: null,
            timestamp: new Date().toLocaleString(),
            status: 'Lead - Unconfirmed',
            notes: notes,
        };
        setEnquiries(prev => [newLead, ...prev]);
        setIsSubmitted(true);
      }

      if (isSubmitted) {
          return (
              <div className="text-center p-4">
                  <CheckCircleIcon className="h-16 w-16 text-green-400 mx-auto" />
                  <h3 className="text-xl font-bold text-brand-gold-light mt-4">Lead Saved!</h3>
                  <p className="text-brand-silver mt-2">The new buyer lead for {buyerDetails.name} has been saved to the system.</p>
                  <Button onClick={() => setAddBuyerModalOpen(false)} className="mt-6 mx-auto">{t('close')}</Button>
              </div>
          );
      }

      if (view === 'confirm') {
        return (
            <div className="space-y-6">
                <div>
                    <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-2">{t('buyerDetails')}</h4>
                    <div className="space-y-1 mt-2">
                        <ConfirmationDetail label={t('fullName')} value={buyerDetails.name} />
                        <ConfirmationDetail label={t('mobileNumber')} value={buyerDetails.mobile} />
                        <ConfirmationDetail label={t('email')} value={buyerDetails.email} />
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-brand-gold-light mb-2 border-b border-gray-700 pb-2">{t('internalNotes')}</h4>
                    <p className="text-sm text-brand-silver-light bg-brand-dark p-3 rounded-md min-h-[50px]">
                        {notes || <span className="italic text-gray-500">No notes provided.</span>}
                    </p>
                </div>
                <div className="pt-4 flex justify-between">
                    <Button variant="secondary" onClick={() => setView('form')}>{t('back')}</Button>
                    <Button onClick={handleConfirmSubmit}>{t('saveChanges')}</Button>
                </div>
            </div>
        )
      }

      return (
          <form onSubmit={handleFormSubmit} className="space-y-4">
                <Input label={t('fullName')} type="text" value={buyerDetails.name} onChange={e => setBuyerDetails(p => ({...p, name: e.target.value}))} required icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
                <Input label={t('mobileNumber')} type="tel" value={buyerDetails.mobile} onChange={e => setBuyerDetails(p => ({...p, mobile: e.target.value}))} required icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
                <Input label={t('emailOptional')} type="email" value={buyerDetails.email || ''} onChange={e => setBuyerDetails(p => ({...p, email: e.target.value}))} icon={<EmailIcon className="h-5 w-5 text-gray-400" />} />
                <label className="block text-sm font-medium text-brand-silver">{t('internalNotes')}</label>
                <textarea 
                    className="w-full bg-brand-purple border border-brand-silver-dark rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-brand-gold focus:border-brand-gold sm:text-sm text-white px-4 py-2"
                    placeholder="e.g., Interested in 22K gold necklaces, budget ~1 Lakh"
                    rows={3}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                />
                <div className="pt-4 flex justify-end">
                    <Button type="submit">Review Buyer Lead</Button>
                </div>
          </form>
      );
  }

  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-brand-gold-light">{t('adminPanel')}</h1>
        <div>
            <Button variant="secondary" onClick={() => setIsLoggedIn(false)}>{t('logout')}</Button>
        </div>
      </div>
      
      <div className="bg-brand-purple rounded-lg shadow-2xl border border-gray-700">
        <div className="border-b border-gray-700">
            <nav className="-mb-px flex space-x-8 px-8" aria-label="Tabs">
                {(['dashboard', 'submissions', 'enquiries'] as AdminTab[]).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`${
                            activeTab === tab
                                ? 'border-brand-gold text-brand-gold'
                                : 'border-transparent text-brand-silver hover:text-white hover:border-gray-500'
                        } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize`}
                    >
                        {t(tab)}
                    </button>
                ))}
            </nav>
        </div>
        
        <div>
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'submissions' && renderSubmissions()}
            {activeTab === 'enquiries' && renderEnquiries()}
        </div>
      </div>

      <Modal isOpen={isKycModalOpen} onClose={() => setKycModalOpen(false)} title="KYC Link Generated">
        <div className="p-4">
            <p className="text-brand-silver text-center">A unique KYC link has been generated for <strong className="text-white">{kycModalContent.name}</strong>.</p>
            <div className="flex items-center gap-2 my-4">
                <Input label="KYC Link" readOnly value={kycModalContent.link} id="kyc-link" className="flex-grow" />
                <Button onClick={() => handleCopyKycLink(kycModalContent.link)} variant="secondary" className="mt-[22px]">
                    {kycLinkCopied ? 'Copied!' : 'Copy'}
                </Button>
            </div>
            <div className="text-xs text-yellow-300 bg-yellow-900/50 p-3 rounded-md text-center mb-4">
              <strong>Note:</strong> This is a simulated link. After sending, you must manually click the "Mark KYC Verified" button on the dashboard once the user hypothetically completes the process.
            </div>
            <a href={`https://wa.me/${kycModalContent.mobile}?text=Hello ${encodeURIComponent(kycModalContent.name)}, please complete your KYC verification for your jewelry submission using this link: ${encodeURIComponent(window.location.origin + kycModalContent.link)}`} target="_blank" rel="noopener noreferrer" className="flex justify-center">
                <Button>
                    <WhatsAppIcon className="h-5 w-5" /> Send via WhatsApp
                </Button>
            </a>
        </div>
      </Modal>

      <Modal isOpen={isSoldModalOpen} onClose={() => setSoldModalOpen(false)} title="Record Final Sale">
        <SoldModalContent />
      </Modal>

       <Modal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} title={t('addNewSellItem')}>
         <AddItemModalContent />
      </Modal>
      
      <Modal isOpen={isAddBuyerModalOpen} onClose={() => setAddBuyerModalOpen(false)} title={t('addNewBuyerLead')}>
         <AddBuyerModalContent setEnquiries={setEnquiries} setAddBuyerModalOpen={setAddBuyerModalOpen} />
      </Modal>

      <Modal isOpen={!!editingEnquiry} onClose={() => setEditingEnquiry(null)} title={t('editEnquiry')}>
        {editingEnquiry && <EditEnquiryModalContent enquiry={editingEnquiry} onSave={handleSaveEnquiryChanges} onCancel={() => setEditingEnquiry(null)} />}
      </Modal>
      
      {submissionToPrint && createPortal(
        <PrintableView submission={submissionToPrint} />,
        document.getElementById('printable-container')!
      )}

    </div>
  );
};

export default AdminDashboard;