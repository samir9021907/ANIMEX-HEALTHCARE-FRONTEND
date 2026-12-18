export type AnimalType = 'COW' | 'BUFFALO' | 'GOAT' | 'SHEEP' | 'POULTRY' | 'HORSE' | 'CAMEL' | 'PIG' | 'PET';

export interface ProductIngredient {
  name: string;
  quantity: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  sku: string;
  category: string;
  subCategory?: string;
  summary: string;
  description: string;
  targetAnimals: AnimalType[];
  isFeatured: boolean;
  isBestSeller: boolean;
  image: string;
  images?: string[];
  videoUrl?: string;
  variants: string[];
  variantMrps?: Record<string, string>;
  benefits: string[];
  ingredients: ProductIngredient[];
  dosage: string;
  diseases: string[];
  mrp?: string;
  storageInfo?: string;
  rating?: number;
  reviewCount?: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  reviewerName: string;
  location: string;
  animalType: string;
  rating: number;
  comment: string;
  verified: boolean;
  status?: 'APPROVED' | 'PENDING' | 'HIDDEN';
  createdAt: string;
}

export interface CompanyInfo {
  name: string;
  cin: string;
  incorporationDate: string;
  roc: string;
  classOfCompany: string;
  activity: string;
  authorisedCapital: string;
  paidUpCapital: string;
  tagline: string;
  address: string;
  phone: string;
  tollFree: string;
  email: string;
  gstin?: string;
  signatoryName?: string;
  signatoryDesignation?: string;
  announcement?: string;
  companyVideoUrl?: string;
  companyVideoTitle?: string;
  companyVideos?: {
    id: string;
    title: string;
    caption: string;
    badge: string;
    url: string;
    poster?: string;
  }[];
  socialLinks?: {
    googleMapsUrl?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  aboutGallery?: {
    id: string;
    title: string;
    caption: string;
    badge: string;
    image: string;
  }[];
  directors: { name: string; din: string; designation: string; dateOfAppointment: string }[];
  certifications: string[];
  aboutHeroBadge?: string;
  aboutHeroDescription?: string;
  aboutHighlights?: { label: string; value: string; sub: string }[];
  aboutStoryBadge?: string;
  aboutStoryHeading?: string;
  aboutStoryPara1?: string;
  aboutStoryPara2?: string;
  aboutStoryPill1?: string;
  aboutStoryPill2?: string;
  aboutVision?: string;
  aboutMissionPoints?: string[];
  aboutQualityBadge?: string;
  aboutQualityTitle?: string;
  aboutQualitySubtitle?: string;
  aboutQualityPillars?: { title: string; desc: string }[];
  aboutQualitySteps?: { step: string; title: string; desc: string }[];
  aboutGalleryBadge?: string;
  aboutGalleryTitle?: string;
  aboutGallerySubtitle?: string;
  aboutCtaTitle?: string;
  aboutCtaSubtitle?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  subCategories?: string[];
}

export interface Disease {
  id: string;
  name: string;
  slug: string;
  summary: string;
  symptoms: string;
  category: string;
  targetAnimals: AnimalType[];
}

export interface Dealer {
  id: string;
  firmName: string;
  contactName: string;
  phone: string;
  email: string;
  district: string;
  state: string;
  address: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  date: string;
}

export interface Testimonial {
  id: string;
  farmerName: string;
  location: string;
  animalType: string;
  comment: string;
  rating: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  productId?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  createdAt: string;
}

export interface AdminStats {
  totalProducts: number;
  totalDealers: number;
  pendingDealers: number;
  totalEnquiries: number;
  pendingEnquiries: number;
  totalFarmersServed: string;
  monthlyGrowthRate: string;
}

export interface CustomerUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  district: string;
  role: 'Farmer / Dairy Owner' | 'Veterinary Doctor' | 'Medical Store / Dealer';
  password?: string;
  createdAt: string;
  avatarUrl?: string;
}
