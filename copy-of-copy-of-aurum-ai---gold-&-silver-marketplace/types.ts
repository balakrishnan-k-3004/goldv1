
// FIX: Removed self-import of `BuyerDetails` which was causing a conflict.
export enum MetalType {
  GOLD = 'Gold',
  SILVER = 'Silver',
}

export interface ItemDetails {
  metalType: MetalType;
  purity: number;
  weight: number;
  stones: number;
  location: string;
}

export interface SellerDetails {
  name: string;
  mobile: string;
  email?: string;
}

export interface BuyerDetails {
  name: string;
  mobile: string;
  email?: string;
}

export enum AiMaterial {
    GOLD = 'Gold',
    SILVER = 'Silver',
    FAKE = 'Fake',
}

export interface AIAnalysisResult {
  material: AiMaterial;
  confidence: number;
}

export interface Estimation {
  min: number;
  max: number;
  timestamp: string;
}

export type View = 'seller' | 'buyer' | 'admin' | 'privacy' | 'terms';

export type SubmissionStatus = 'New' | 'Approved' | 'Rejected' | 'KYC Requested' | 'KYC Verified' | 'Published' | 'Sold' | 'Pending Admin Review';

export type EnquiryStatus = 'New' | 'Contacted' | 'Negotiating' | 'Closed - Won' | 'Closed - Lost' | 'Lead - Unconfirmed';

export interface BankAccountDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}

export interface KycDetails {
  panNumber: string;
  aadhaarNumber: string;
  bankAccount: BankAccountDetails;
}

export interface Submission {
  id: string;
  sellerDetails: SellerDetails;
  itemDetails: ItemDetails;
  aiResult: AIAnalysisResult;
  estimation: Estimation;
  status: SubmissionStatus;
  imageUrl: string;
  internalNotes: string;
  publishedPrice?: number;
  kycLink?: string;
  isKycVerified?: boolean;
  kycDetails?: KycDetails;
  soldTo?: BuyerDetails;
  finalSalePrice?: number;
}

export interface Enquiry {
  id: string;
  buyerDetails: BuyerDetails;
  item: Submission | null;
  timestamp: string;
  status: EnquiryStatus;
  notes?: string;
}
