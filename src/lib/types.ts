export interface Product {
  id: number;
  code: string;
  name: string;
  category: string;
  variant: string | null;
  priceThb: number;
  owned: boolean;
}

export interface MeProfile {
  id: number;
  discordUsername: string;
  discordEmail: string | null;
  role: "student" | "admin";
  profileComplete: boolean;
  fullName: string | null;
  nickname: string | null;
  age: number | null;
  schoolFull: string | null;
  schoolAbbr: string | null;
  curriculum: string | null;
  grade: string | null;
  youtubeEmail: string | null;
  studentPhone: string | null;
  parentPhone: string | null;
  registrantRelationship: string | null;
  locale: "th" | "en";
}

export interface ProfileInput {
  fullName: string;
  nickname: string;
  age: number;
  schoolFull: string;
  schoolAbbr: string;
  curriculum: string;
  grade: string;
  youtubeEmail: string;
  studentPhone: string;
  parentPhone: string;
  registrantRelationship: string;
  locale: "th" | "en";
}

export interface OrderSummary {
  id: number;
  status: "awaiting_payment" | "pending_review" | "approved" | "rejected";
  expectedAmountThb: number;
  createdAt: string;
  rejectReason: string | null;
}

export interface OrderDetail {
  id: number;
  status: OrderSummary["status"];
  expectedAmountThb: number;
  hasSlip: boolean;
  rejectReason: string | null;
  items: { productId: number; name: string; code: string; priceThb: number }[];
}

export interface LibraryItem {
  productId: number;
  name: string;
  hasPdf: boolean;
  youtubeUrls: string[];
}
