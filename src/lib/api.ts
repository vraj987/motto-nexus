// lib/api.ts
import type { Project, User } from "./types";

const API_URL = import.meta.env.VITE_API_URL;
const COMPANY_ID = import.meta.env.VITE_COMPANY_ID || "1";

// ─── Auth API ────────────────────────────────────────────────────────────────

/**
 * Step 1 – Send OTP
 * POST login.php  { company_id, type, mobile }
 */
export async function sendOtpApi(mobile: string): Promise<{ status: string; error: string }> {
  const formData = new FormData();
  formData.append("company_id", COMPANY_ID);
  formData.append("type", "1");
  formData.append("mobile", mobile);

  const response = await fetch(`${API_URL}login.php`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();
  return result; // { status: "1"|"0", error: "..." }
}

/**
 * Step 2 – Verify OTP
 * POST verify_login.php  { company_id, type, mobile, otp, android_token, ios_token }
 * Returns the raw row from tbl_user on success.
 */
export async function verifyOtpApi(
  mobile: string,
  otp: string
): Promise<{ status: string; error: string; result: any[] }> {
  const formData = new FormData();
  formData.append("company_id", COMPANY_ID);
  formData.append("type", "1");
  formData.append("mobile", mobile);
  formData.append("otp", otp);
  formData.append("android_token", "");
  formData.append("ios_token", "");

  const response = await fetch(`${API_URL}verify_login.php`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();
  return result; // { status: "1"|"0", error: "...", result: [row] }
}

// ─── Map raw API user row → User ─────────────────────────────────────────────

export function mapApiUser(row: any): User {
  return {
    // Convenience aliases used throughout the UI
    fullName: row.user_name ?? "",
    code: row.user_code ?? "",
    mobile: row.user_mobile ?? "",

    // Raw fields – keep everything the API returns
    user_id: row.user_id,
    user_name: row.user_name,
    user_code: row.user_code,
    user_mobile: row.user_mobile,
    user_email: row.user_email,
    user_address: row.user_address,
    user_city_id: row.user_city_id,
    user_state_id: row.user_state_id,
    city_name: row.city_name,
    state_name: row.state_name,
    company_id: row.company_id,
    user_is_reporting_manager: row.user_is_reporting_manager,
    user_payroll: row.user_payroll,
    user_status: row.user_status,
    user_profile_image: row.user_profile_image,
    is_deleted: row.is_deleted,
  };
}

// ─── Projects API ─────────────────────────────────────────────────────────────

async function apiCall(type: number, data: any = {}): Promise<any> {
  const formData = new FormData();
  formData.append("type", type.toString());

  Object.keys(data).forEach((key) => {
    if (Array.isArray(data[key])) {
      data[key].forEach((item: any, index: number) => {
        if (typeof item === "object") {
          Object.keys(item).forEach((subKey) => {
            formData.append(`${key}[${index}][${subKey}]`, item[subKey]);
          });
        } else {
          formData.append(`${key}[${index}]`, item);
        }
      });
    } else if (data[key] !== undefined && data[key] !== null && data[key] !== "") {
      formData.append(key, data[key]);
    }
  });

  const response = await fetch(`${API_URL}projects.php`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (result.status !== "success") {
    throw new Error(result.message || "API call failed");
  }

  return result;
}

function convertApiToProject(apiData: any): Project {
  return {
    id: apiData.project_id,
    builderFirm: apiData.project_builder_firm_name,
    siteAddress: apiData.project_site_address,
    contactName: apiData.project_cont_act_person_name,
    contactNumber: apiData.project_cont_act_person_number,
    dateOfRegistration: apiData.project_date_of_registaion,
    requirement: apiData.project_requiredments,
    stage: apiData.project_stage,
    reqMonth: apiData.project_requiredment_in_which_month,
    reqYear: apiData.project_requiredment_in_which_year || new Date(apiData.c_date).getFullYear().toString(),
    note: apiData.project_note || "",
    dealerName: apiData.project_dealer_name,
    city: apiData.project_city,
    addedBy: apiData.project_added_by,
    products: (apiData.project_details || []).map((detail: any) => ({
      id: detail.pd_id,
      size: detail.pd_size,
      design: detail.pd_desing,
      qty: detail.pd_qty,
    })),
  };
}

export async function fetchProjectsFromApi(filters?: {
  start_date?: string;
  end_date?: string;
  city?: string;
  stage?: string;
  project_id?: string;
}): Promise<Project[]> {
  const data = await apiCall(1, filters || {});
  if (data.data && Array.isArray(data.data)) {
    return data.data.map(convertApiToProject);
  }
  return [];
}

export async function addProjectToApi(
  project: Omit<Project, "id">
): Promise<{ project_id: string }> {
  const pd_size: string[] = [];
  const pd_desing: string[] = [];
  const pd_qty: string[] = [];

  project.products.forEach((product) => {
    pd_size.push(product.size);
    pd_desing.push(product.design);
    pd_qty.push(product.qty);
  });

  const data = await apiCall(2, {
    project_builder_firm_name: project.builderFirm,
    project_site_address: project.siteAddress,
    project_cont_act_person_name: project.contactName,
    project_cont_act_person_number: project.contactNumber,
    project_date_of_registaion: project.dateOfRegistration.split("T")[0],
    project_requiredments: project.requirement,
    project_stage: project.stage,
    project_requiredment_in_which_month: project.reqMonth,
    project_requiredment_in_which_year: project.reqYear,
    project_note: project.note,
    project_dealer_name: project.dealerName,
    project_city: project.city,
    project_added_by: COMPANY_ID,
    pd_size,
    pd_desing,
    pd_qty,
  });

  return { project_id: data.project_id };
}

export async function updateProjectInApi(
  projectId: string,
  project: Omit<Project, "id">
): Promise<void> {
  const pd_size: string[] = [];
  const pd_desing: string[] = [];
  const pd_qty: string[] = [];

  project.products.forEach((product) => {
    pd_size.push(product.size);
    pd_desing.push(product.design);
    pd_qty.push(product.qty);
  });

  await apiCall(3, {
    project_id: projectId,
    project_builder_firm_name: project.builderFirm,
    project_site_address: project.siteAddress,
    project_cont_act_person_name: project.contactName,
    project_cont_act_person_number: project.contactNumber,
    project_date_of_registaion: project.dateOfRegistration.split("T")[0],
    project_requiredments: project.requirement,
    project_stage: project.stage,
    project_requiredment_in_which_month: project.reqMonth,
    project_requiredment_in_which_year: project.reqYear,
    project_note: project.note,
    project_dealer_name: project.dealerName,
    project_city: project.city,
    project_added_by: COMPANY_ID,
    details_action: "update",
    pd_size,
    pd_desing,
    pd_qty,
  });
}

export async function deleteProjectFromApi(projectId: string): Promise<void> {
  await apiCall(4, { project_id: projectId });
}