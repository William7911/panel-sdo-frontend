export type UserRole = "admin" | "user";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export type CustomerPlan = "free" | "pro" | "enterprise";
export type CustomerStatus = "active" | "pending" | "inactive";

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  plan: CustomerPlan;
  status: CustomerStatus;
  mrr: number;
  createdAt: string;
  updatedAt: string;
}

export interface SdoMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SdoResponse<T> {
  data: T;
}

export interface SdoCollection<T> {
  data: T[];
  meta: SdoMeta;
}

export type ActivityType = "auth" | "customer" | "user";

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  message: string;
  actor: string;
  at: string;
}

export interface DashboardSummary {
  kpis: {
    totalCustomers: number;
    activeCustomers: number;
    mrr: number;
    newThisMonth: number;
    newPreviousMonth: number;
    mrrGrowth: number;
    activeRate: number;
  };
  revenueSeries: { month: string; label: string; value: number }[];
  planDistribution: { plan: CustomerPlan; count: number; mrr: number }[];
  statusDistribution: { status: CustomerStatus; count: number }[];
  latestCustomers: Customer[];
  topCustomers: Customer[];
  activity: ActivityEntry[];
}
