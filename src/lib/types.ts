export type AIProvider = "gemini" | "groq";

export interface HeroContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  statCarsServiced: string;
  statWarrantyMonths: string;
  statAvgDiagnostic: string;
}

export interface ContactsContent {
  brandName: string;
  city: string;
  address: string;
  phonePrimary: string;
  phoneSecondary: string;
  workHours: string;
  telegramHandle: string;
}

export interface PromoContent {
  title: string;
  description: string;
  priceUzs: number;
  oldPriceUzs: number;
  badgeText: string;
}

export interface SiteContentData {
  hero: HeroContent;
  contacts: ContactsContent;
  promo: PromoContent;
}

export interface ServiceItem {
  id: number;
  category: string;
  title: string;
  description: string;
  price_uzs: number;
  duration: string;
  is_popular: boolean;
  sort_order: number;
}

export interface QAEntry {
  id: number;
  question: string;
  answer: string;
  keywords: string[];
  source: "admin" | "ai";
  model: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: number;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  source: "user" | "database" | "gemini" | "groq";
  qa_entry_id: number | null;
  is_edited: boolean;
  created_at: string;
  updated_at: string;
}

export interface FeedbackSubmission {
  id: number;
  name: string;
  phone: string;
  car_model: string | null;
  service_interest: string | null;
  message: string | null;
  source: "web" | "telegram_mini_app";
  telegram_user_id: string | null;
  telegram_sent: boolean;
  status: "new" | "in_progress" | "done";
  created_at: string;
}

export interface AppSettings {
  ai_provider: AIProvider;
}
