import { Submission, MetalType, AiMaterial } from './types';

// Location-specific market rates from goodreturns.in (in INR per gram)
// Mocked for different cities in Tamil Nadu.
export const TAMIL_NADU_CITIES = ['Madurai', 'Chennai', 'Coimbatore', 'Tiruchirappalli', 'Salem'];
export const DEFAULT_LOCATION = 'Madurai';

export const MARKET_RATES: Record<string, { gold: number; silver: number }> = {
  'Madurai': { gold: 7350, silver: 92.5 },
  'Chennai': { gold: 7380, silver: 93.0 },
  'Coimbatore': { gold: 7365, silver: 92.8 },
  'Tiruchirappalli': { gold: 7355, silver: 92.6 },
  'Salem': { gold: 7360, silver: 92.7 },
};

export const mockSubmissions: Submission[] = [
  {
    id: 'sub1',
    sellerDetails: { name: 'Ravi Kumar', mobile: '9876543210', email: 'ravi.k@example.com' },
    itemDetails: { metalType: MetalType.GOLD, purity: 22, weight: 15.5, stones: 2, location: 'Chennai' },
    aiResult: { material: AiMaterial.GOLD, confidence: 94.2 },
    estimation: { min: 95340, max: 100560, timestamp: '2023-10-27 10:30 AM' },
    status: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1617038220319-b1c3ffcf0f18?q=80&w=800&auto=format&fit=crop',
    internalNotes: 'Customer called, seems eager to sell. Follow up tomorrow.',
  },
  {
    id: 'sub2',
    sellerDetails: { name: 'Priya Sharma', mobile: '8765432109' },
    itemDetails: { metalType: MetalType.SILVER, purity: 92.5, weight: 250, stones: 0, location: 'Madurai' },
    aiResult: { material: AiMaterial.SILVER, confidence: 91.8 },
    estimation: { min: 20250, max: 21370, timestamp: '2023-10-27 09:15 AM' },
    status: 'KYC Requested',
    imageUrl: 'https://images.unsplash.com/photo-1610173826978-97c7674e3c03?q=80&w=800&auto=format&fit=crop',
    internalNotes: 'Item verified. KYC link sent to customer.',
    kycLink: '/kyc/initiate?subId=sub2&token=abc123xyz',
  },
  {
    id: 'sub3',
    sellerDetails: { name: 'Amit Singh', mobile: '7654321098', email: 'amit.s@example.com' },
    itemDetails: { metalType: MetalType.GOLD, purity: 18, weight: 8.2, stones: 5, location: 'Salem' },
    aiResult: { material: AiMaterial.FAKE, confidence: 85.5 },
    estimation: { min: 45100, max: 47580, timestamp: '2023-10-26 05:45 PM' },
    status: 'Rejected',
    imageUrl: 'https://images.unsplash.com/photo-1588444968368-eb4270a27378?q=80&w=800&auto=format&fit=crop',
    internalNotes: 'AI flagged as fake. Visual inspection confirms it is plated. Rejected via SMS.',
  },
  {
    id: 'pub1',
    sellerDetails: { name: 'Sunita Devi', mobile: '7651234098', email: 'sunita.d@example.com' },
    itemDetails: { metalType: MetalType.GOLD, purity: 22, weight: 12.0, stones: 8, location: 'Coimbatore' },
    aiResult: { material: AiMaterial.GOLD, confidence: 98.1 },
    estimation: { min: 78100, max: 82400, timestamp: '2023-10-28 11:00 AM' },
    status: 'Published',
    imageUrl: 'https://images.unsplash.com/photo-1595816399682-3e6a4a1f8b1c?q=80&w=800&auto=format&fit=crop', // Gold Necklace
    internalNotes: 'Published to marketplace. High demand item.',
    publishedPrice: 95000,
    isKycVerified: true,
  },
  {
    id: 'pub2',
    sellerDetails: { name: 'Anjali Mehta', mobile: '9876501234' },
    itemDetails: { metalType: MetalType.SILVER, purity: 92.5, weight: 85.0, stones: 0, location: 'Madurai' },
    aiResult: { material: AiMaterial.SILVER, confidence: 96.2 },
    estimation: { min: 7000, max: 7500, timestamp: '2023-10-29 10:00 AM' },
    status: 'Published',
    imageUrl: 'https://images.unsplash.com/photo-1619119069152-4a04cde5b736?q=80&w=800&auto=format&fit=crop', // Silver bracelet
    internalNotes: 'Elegant silver bracelet, good condition.',
    publishedPrice: 9200,
    isKycVerified: true,
  },
  {
    id: 'pub3',
    sellerDetails: { name: 'Vikram Singh', mobile: '8887776665' },
    itemDetails: { metalType: MetalType.GOLD, purity: 18, weight: 5.8, stones: 1, location: 'Chennai' },
    aiResult: { material: AiMaterial.GOLD, confidence: 99.0 },
    estimation: { min: 38000, max: 41000, timestamp: '2023-10-29 02:00 PM' },
    status: 'Published',
    imageUrl: 'https://images.unsplash.com/photo-1605295969871-61a7f5f90352?q=80&w=800&auto=format&fit=crop', // Gold Ring
    internalNotes: 'Men\'s gold ring with a single small diamond.',
    publishedPrice: 48500,
    isKycVerified: true,
  },
  {
    id: 'pub4',
    sellerDetails: { name: 'Meena Iyer', mobile: '7778889990' },
    itemDetails: { metalType: MetalType.SILVER, purity: 92.5, weight: 120.0, stones: 15, location: 'Salem' },
    aiResult: { material: AiMaterial.SILVER, confidence: 94.5 },
    estimation: { min: 9800, max: 10400, timestamp: '2023-10-30 09:30 AM' },
    status: 'Published',
    imageUrl: 'https://images.unsplash.com/photo-1631690226978-838181283a15?q=80&w=800&auto=format&fit=crop', // Silver chain/anklet
    internalNotes: 'Heavy silver anklet with small bells.',
    publishedPrice: 13500,
    isKycVerified: true,
  },
  {
    id: 'pub5',
    sellerDetails: { name: 'Rajesh Khanna', mobile: '9123456789' },
    itemDetails: { metalType: MetalType.GOLD, purity: 24, weight: 20.0, stones: 0, location: 'Chennai' },
    aiResult: { material: AiMaterial.GOLD, confidence: 99.8 },
    estimation: { min: 135000, max: 140000, timestamp: '2023-11-01 11:00 AM' },
    status: 'Published',
    imageUrl: 'https://images.unsplash.com/photo-1603910234614-a82b9a1a31c7?q=80&w=800&auto=format&fit=crop', // Gold Bar/Coin like
    internalNotes: '24K Gold Biscuit.',
    publishedPrice: 155000,
    isKycVerified: true,
  },
];
