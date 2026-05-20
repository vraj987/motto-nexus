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
  dateOfRegistration: string; 
  requirement: string;
  stage: Stage;
  reqMonth: string;
  reqYear: string; 
  note: string;
  dealerName: string;
  city: string;
  addedBy?: string;
  products: Product[];
}

// Full user object returned from verify_login.php $result['result'][0]
export interface User {
  // Core fields used in UI
  fullName: string;   // mapped from user_name
  code: string;       // mapped from user_code
  mobile: string;     // mapped from user_mobile

  // Raw API fields stored for reference
  user_id: string;
  user_name: string;
  user_code: string;
  user_mobile: string;
  user_email?: string;
  user_address?: string;
  user_city_id?: string;
  user_state_id?: string;
  city_name?: string;
  state_name?: string;
  company_id: string;
  user_is_reporting_manager?: string;
  user_payroll?: string;
  user_status?: string;
  user_profile_image?: string;
  is_deleted?: string;
}