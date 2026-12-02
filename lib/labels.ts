import type { CustomerPlan, CustomerStatus, UserRole } from "./types";

export const planLabels: Record<CustomerPlan, string> = {
  free: "Free",
  pro: "Pro",
  enterprise: "Enterprise",
};

export const statusLabels: Record<CustomerStatus, string> = {
  active: "Activo",
  pending: "Pendiente",
  inactive: "Inactivo",
};

export const roleLabels: Record<UserRole, string> = {
  admin: "Administrador",
  user: "Usuario",
};

export type BadgeTone =
  | "slate"
  | "indigo"
  | "violet"
  | "emerald"
  | "amber"
  | "rose";

export const planTones: Record<CustomerPlan, BadgeTone> = {
  free: "slate",
  pro: "indigo",
  enterprise: "violet",
};

export const statusTones: Record<CustomerStatus, BadgeTone> = {
  active: "emerald",
  pending: "amber",
  inactive: "slate",
};

export const roleTones: Record<UserRole, BadgeTone> = {
  admin: "indigo",
  user: "slate",
};
