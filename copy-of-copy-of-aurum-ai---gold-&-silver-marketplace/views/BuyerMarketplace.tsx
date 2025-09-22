
import React, { useState, useEffect, useMemo } from 'react';
import { Submission, BuyerDetails, Enquiry, MetalType } from '../types';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';
import FilterIcon from '../components/icons/FilterIcon';
import { useLocale } from '../hooks/useLocale';
import LazyImage from '../components/ui/LazyImage';
import UserIcon from '../components/icons/UserIcon';
import PhoneIcon from '../components/icons/PhoneIcon';
import EmailIcon from '../components/icons/EmailIcon';
import GemIcon from '../components/icons/GemIcon';
import KaratIcon from '../components/icons/KaratIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import WeightIcon from '../components/icons/WeightIcon';

interface BuyerMarketplaceProps {
  items: Submission[];
  onEnquire: (enquiry: Enquiry) => void;
}

const BuyerMarketplace: React.FC<BuyerMarketplaceProps> = ({ items, onEnquire }) => {
  const [selectedItem, setSelectedItem] = useState<Submission | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [buyerDetails, setBuyerDetails] = useState<BuyerDetails>({ name: '', mobile: '' });
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isEnquirySubmitted, setIsEnquirySubmitted] = useState(false);
  
  const { t } = useLocale();

  // Filter states
  const [filteredItems, setFilteredItems] = useState<Submission[]>(items);
  const [metalType, setMetalType] = useState('all');
  const [purity, setPurity] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minWeight, setMinWeight] = useState('');
  const [maxWeight, setMaxWeight] = useState('');

  const { maxPriceValue, maxWeightValue } = useMemo(() => {
    if (items.length === 0) return { maxPriceValue: 500000, maxWeightValue: 500 };
    const prices = items.map(i => i.publishedPrice || 0);
    const weights = items.map(i => i.itemDetails.weight || 0);
    return {
        maxPriceValue: Math.max(...prices),
        maxWeightValue: Math.max(...weights),
    };
  }, [items]);
  
  useEffect(() => {
    const minP = minPrice === '' ? 0 : parseFloat(minPrice);
    const maxP = maxPrice === '' ? Infinity : parseFloat(maxPrice);
    const minW = minWeight === '' ? 0 : parseFloat(minWeight);
    const maxW = maxWeight === '' ? Infinity : parseFloat(maxWeight);

    const newFilteredItems = items
      .filter(item => metalType === 'all' || item.itemDetails.metalType === metalType)
      .filter(item => purity === 'all' || item.itemDetails.purity === Number(purity))
      .filter(item => (item.publishedPrice || 0) >= minP && (item.publishedPrice || 0) <= maxP)
      .filter(item => item.itemDetails.weight >= minW && item.itemDetails.weight <= maxW);

    setFilteredItems(newFilteredItems);
  }, [items, metalType, purity, minPrice, maxPrice, minWeight, maxWeight]);

  const resetFilters = () => {
    setMetalType('all');
    setPurity('all');
    setMinPrice('');
    setMaxPrice('');
    setMinWeight('');
    setMaxWeight('');
  };

  const openEnquiryModal = (item: Submission) => {
    setSelectedItem(item);
    setIsModalOpen(true);
    setIsEnquirySubmitted(false);
    setBuyerDetails({ name: '', mobile: '' });
    setOtp('');
    setIsOtpSent(false);
    setOtpError('');
  };

  const handleSendOtp = () => {
    if(buyerDetails.name && buyerDetails.mobile) {
      setIsOtpSent(true);
    }
  }

  const handleVerifyAndSubmit = () => {
    if (!selectedItem) return;
    setIsVerifying(true);
    setOtpError('');
    setTimeout(() => {
      if (otp === '1234') {
        const newEnquiry: Enquiry = {
          id: `enq_${new Date().getTime()}`,
          buyerDetails,
          item: selectedItem,
          timestamp: new Date().toLocaleString(),
          status: 'New',
        };
        onEnquire(newEnquiry);
        setIsEnquirySubmitted(true);
      } else {
        setOtpError('Invalid OTP. Please try again.');
      }
      setIsVerifying(false);
    }, 1000);
  };
  
  const renderModalContent = () => {
    if(isEnquirySubmitted) {
      return (
        <div className="text-center p-4">
          <CheckCircleIcon className="h-16 w-16 text-green-400 mx-auto" />
          <h3 className="text-xl font-bold text-brand-gold-light mt-4">{t('enquirySent')}</h3>
          <p className="text-brand-silver mt-2">{t('enquiryThankYou', { name: buyerDetails.name, mobile: buyerDetails.mobile })}</p>
          <Button onClick={() => setIsModalOpen(false)} className="mt-6 mx-auto">{t('close')}</Button>
        </div>
      );
    }

    return (
       <div className="space-y-4">
          <p className="text-brand-silver" dangerouslySetInnerHTML={{ __html: t('youAreInterestedIn', { item: `<strong class="text-white">${selectedItem?.itemDetails.metalType} (${selectedItem?.itemDetails.weight}g)</strong>` })}} />
          <Input label={t('fullName')} type="text" value={buyerDetails.name} onChange={e => setBuyerDetails(p => ({...p, name: e.target.value}))} icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
          <Input label={t('mobileNumber')} type="tel" value={buyerDetails.mobile} onChange={e => setBuyerDetails(p => ({...p, mobile: e.target.value}))} icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
          <Input label={t('emailOptional')} type="email" value={buyerDetails.email || ''} onChange={e => setBuyerDetails(p => ({...p, email: e.target.value}))} icon={<EmailIcon className="h-5 w-5 text-gray-400" />} />

          {isOtpSent && (
            <div className="border-t border-gray-700 pt-4 mt-4">
              <p className="text-sm text-center text-brand-silver-light mb-2" dangerouslySetInnerHTML={{ __html: t('otpDemo', { otp: `<strong class="text-brand-gold">'1234'</strong>` }) }} />
              <Input label={t('enterOtp')} type="text" value={otp} onChange={e => setOtp(e.target.value)} maxLength={4} />
              {otpError && <p className="text-red-400 text-xs mt-1">{otpError}</p>}
            </div>
          )}

          <div className="pt-4">
             {!isOtpSent ? (
                <Button onClick={handleSendOtp} className="w-full" disabled={!buyerDetails.name || !buyerDetails.mobile}>{t('sendOtp')}</Button>
             ) : (
                <Button onClick={handleVerifyAndSubmit} className="w-full" disabled={isVerifying || otp.length !== 4}>
                  {isVerifying ? <Spinner size="sm" /> : t('submitEnquiry')}
                </Button>
             )}
          </div>
       </div>
    );
  }

  const MetalBadge: React.FC<{ type: MetalType }> = ({ type }) => {
    const isGold = type === MetalType.GOLD;
    return (
        <span className={`absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-full text-brand-dark shadow-md ${isGold ? 'bg-brand-gold' : 'bg-brand-silver'}`}>
            {t(isGold ? 'gold' : 'silver')}
        </span>
    );
  };

  return (
    <div className="container mx-auto">
      <h1 className="text-4xl font-extrabold text-center text-brand-gold mb-4">{t('marketplaceTitle')}</h1>
      <p className="text-center text-brand-silver-dark mb-8 max-w-2xl mx-auto">{t('marketplaceDescription')}</p>

      {/* Filters */}
      <div className="mb-8 p-4 bg-brand-purple rounded-lg border border-gray-700 shadow-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-end">
              <Select label={t('metalType')} value={metalType} onChange={(e) => setMetalType(e.target.value)} icon={<GemIcon className="h-5 w-5 text-gray-400" />}>
                  <option value="all">All Metals</option>
                  <option value={MetalType.GOLD}>{t('gold')}</option>
                  <option value={MetalType.SILVER}>{t('silver')}</option>
              </Select>
              <Select label={t('purityKarat')} value={purity} onChange={(e) => setPurity(e.target.value)} disabled={metalType === MetalType.SILVER} icon={<KaratIcon className="h-5 w-5 text-gray-400" />}>
                  <option value="all">All Purities</option>
                  <option value="24">24K</option>
                  <option value="22">22K</option>
                  <option value="18">18K</option>
                  <option value="14">14K</option>
              </Select>
              <div className="grid grid-cols-2 gap-2">
                <Input label="Min Price" type="number" placeholder="₹0" value={minPrice} onChange={e => setMinPrice(e.target.value)} icon={<RupeeIcon className="h-5 w-5 text-gray-400" />} />
                <Input label="Max Price" type="number" placeholder={`₹${maxPriceValue.toLocaleString()}`} value={maxPrice} onChange={e => setMaxPrice(e.target.value)} icon={<RupeeIcon className="h-5 w-5 text-gray-400" />} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input label="Min Weight" type="number" placeholder="0g" value={minWeight} onChange={e => setMinWeight(e.target.value)} icon={<WeightIcon className="h-5 w-5 text-gray-400" />} />
                <Input label="Max Weight" type="number" placeholder={`${maxWeightValue}g`} value={maxWeight} onChange={e => setMaxWeight(e.target.value)} icon={<WeightIcon className="h-5 w-5 text-gray-400" />} />
              </div>
              <Button variant="secondary" onClick={resetFilters} className="h-10">
                <FilterIcon className="h-4 w-4 mr-2" />
                Reset
              </Button>
          </div>
      </div>
      
      <div className="mb-6 text-sm text-brand-silver">
        Showing <span className="font-bold text-white">{filteredItems.length}</span> of <span className="font-bold text-white">{items.length}</span> items
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-brand-purple rounded-lg overflow-hidden shadow-lg border border-gray-800 hover:shadow-brand-gold/20 hover:border-brand-gold-dark transition-all duration-300 transform hover:-translate-y-1 flex flex-col group">
              <div className="relative aspect-square w-full overflow-hidden">
                <LazyImage
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src={item.imageUrl}
                  alt={`${item.itemDetails.metalType} jewelry`}
                  placeholderClassName="bg-brand-dark"
                />
                <MetalBadge type={item.itemDetails.metalType} />
              </div>
              <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-brand-silver-light truncate">{`${item.itemDetails.purity}K ${t(item.itemDetails.metalType.toLowerCase() as 'gold' | 'silver')}`}</h3>
                <p className="text-2xl font-semibold text-white my-2">₹{item.publishedPrice?.toLocaleString('en-IN')}</p>
                <div className="flex justify-between text-xs text-brand-silver-dark border-t border-gray-700 pt-3 mt-2">
                  <span className="flex items-center gap-1.5">
                    <KaratIcon className="h-3.5 w-3.5" />
                    <span>{t('purity')}: <span className="font-medium text-brand-silver">{item.itemDetails.purity}K</span></span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <WeightIcon className="h-3.5 w-3.5" />
                    <span>{t('weight')}: <span className="font-medium text-brand-silver">{item.itemDetails.weight}g</span></span>
                  </span>
                </div>
                <div className="mt-auto pt-4">
                    <Button onClick={() => openEnquiryModal(item)} className="w-full">{t('imInterested')}</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-brand-purple rounded-lg border border-dashed border-gray-700">
          <h2 className="text-2xl text-brand-silver">{t('marketplaceEmpty')}</h2>
          <p className="text-brand-silver-dark mt-2">No items match your current filters. Try adjusting your search.</p>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('expressInterest')}>
        {renderModalContent()}
      </Modal>
    </div>
  );
};

export default BuyerMarketplace;