// ========================================
// ASX Warranty System - Type Definitions
// ========================================

export interface Endereco {
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  cep: string;
}

export interface User {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  email: string;
  telefone: string;
  endereco: Endereco;
  senha: string;
}

export interface Product {
  code: string;
  description: string;
  unit: string;
}

export interface Category {
  name: string;
  slug: string;
  productCount: number;
  products: Product[];
}

export interface ProductCatalog {
  categories: Category[];
  totalProducts: number;
}

export interface WarrantyItem {
  product: Product;
  quantity: number;
}

// ---- Ticket Management ----

export type TicketStatus = "aberto" | "fechado";

export interface TicketAttachment {
  name: string;
  type: "image" | "video" | "document";
  url: string;
}

export interface TicketMessage {
  id: string;
  author: string;
  role: "cliente" | "atendente";
  content: string;
  createdAt: string;
  attachments?: TicketAttachment[];
  badge?: string;
}

export interface SatisfactionSurvey {
  resolved: string | null;
  rating: string | null;
  message: string;
}

export interface WarrantyTicket {
  id: string;
  protocol: string;
  subject: string;
  status: TicketStatus;
  user: Omit<User, "senha">;
  items: WarrantyItem[];
  messages: TicketMessage[];
  survey?: SatisfactionSurvey;
  createdAt: string;
  closedAt?: string;
}
