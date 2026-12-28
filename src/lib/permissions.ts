export type Role = "ADMIN" | "PHARMACIST" | "STAFF" | "CUSTOMER";

export function canAccessAdmin(role: Role | undefined) {
  return role === "ADMIN" || role === "PHARMACIST" || role === "STAFF";
}

export function canReviewPrescriptions(role: Role | undefined) {
  return role === "ADMIN" || role === "PHARMACIST";
}

export function canAccessScheduleRecords(role: Role | undefined) {
  return role === "ADMIN" || role === "PHARMACIST";
}

export function canManageSettings(role: Role | undefined) {
  return role === "ADMIN";
}

export function canManageUsers(role: Role | undefined) {
  return role === "ADMIN";
}

export function canViewCustomers(role: Role | undefined) {
  return role === "ADMIN" || role === "PHARMACIST";
}

export function canManageCatalogue(role: Role | undefined) {
  return role === "ADMIN" || role === "STAFF";
}

export function canChangeClassification(role: Role | undefined) {
  return role === "ADMIN" || role === "PHARMACIST";
}

export function canEnableDispensing(role: Role | undefined) {
  return role === "ADMIN";
}

export function roleLabel(role: Role) {
  switch (role) {
    case "ADMIN":
      return "Owner / Admin";
    case "PHARMACIST":
      return "Registered Pharmacist";
    case "STAFF":
      return "Staff";
    case "CUSTOMER":
      return "Customer";
  }
}
