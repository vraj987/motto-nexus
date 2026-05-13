export type Stage =
  | "Design Selection Done"
  | "Sample Submitted"
  | "Mock Up Done"
  | "Supply On Going";

export const STAGES: Stage[] = [
  "Design Selection Done",
  "Sample Submitted",
  "Mock Up Done",
  "Supply On Going",
];

export interface Product {
  id: string;
  size: string;
  design: string;
  qty: string;
}

export interface Project {
  id: string;
  builderFirm: string;
  siteAddress: string;
  contactName: string;
  contactNumber: string;
  dateOfRegistration: string; // ISO
  requirement: string;
  stage: Stage;
  reqMonth: string;
  reqYear: string;
  note: string;
  dealerName: string;
  city: string;
  products: Product[];
}

export interface User {
  fullName: string;
  code: string;
  mobile: string;
}
