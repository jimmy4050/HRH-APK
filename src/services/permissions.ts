import { UserRole } from '../types';

export interface RolePermissions {
  canRegisterPatients: boolean;
  canEditPatients: boolean;
  canImportPatients: boolean;
  canCaptureOpIpConsent: boolean;
  canCaptureOtConsent: boolean;
  canSignAsDoctor: boolean;
  canSignAsWitness: boolean;
  canWithdrawConsent: boolean;
  canDeclareEmergency: boolean;
  canManageRightsRequests: boolean;
  canManageBreaches: boolean;
  canViewAuditLog: boolean;
  canViewReports: boolean;
  canApproveRetentionDeletion: boolean;
  canArchiveAndPrint: boolean;
  canManageUsers: boolean;
  canManageTemplates: boolean;
  canManageSettings: boolean;
  canCreateBackup: boolean;
  canRestoreBackup: boolean;
}

const MATRIX: Record<UserRole, RolePermissions> = {
  admin: {
    canRegisterPatients: true,
    canEditPatients: true,
    canImportPatients: true,
    canCaptureOpIpConsent: true,
    canCaptureOtConsent: true,
    canSignAsDoctor: true,
    canSignAsWitness: true,
    canWithdrawConsent: true,
    canDeclareEmergency: true,
    canManageRightsRequests: true,
    canManageBreaches: true,
    canViewAuditLog: true,
    canViewReports: true,
    canApproveRetentionDeletion: true,
    canArchiveAndPrint: true,
    canManageUsers: true,
    canManageTemplates: true,
    canManageSettings: true,
    canCreateBackup: true,
    canRestoreBackup: true,
  },
  front_desk: {
    canRegisterPatients: true,
    canEditPatients: true,
    canImportPatients: true,
    canCaptureOpIpConsent: true,
    canCaptureOtConsent: false,
    canSignAsDoctor: false,
    canSignAsWitness: true,
    canWithdrawConsent: true,
    canDeclareEmergency: false,
    canManageRightsRequests: false,
    canManageBreaches: false,
    canViewAuditLog: false,
    canViewReports: false,
    canApproveRetentionDeletion: false,
    canArchiveAndPrint: true,
    canManageUsers: false,
    canManageTemplates: false,
    canManageSettings: false,
    canCreateBackup: false,
    canRestoreBackup: false,
  },
  nurse: {
    canRegisterPatients: false,
    canEditPatients: true,
    canImportPatients: false,
    canCaptureOpIpConsent: true,
    canCaptureOtConsent: true,
    canSignAsDoctor: false,
    canSignAsWitness: true,
    canWithdrawConsent: true,
    canDeclareEmergency: false,
    canManageRightsRequests: false,
    canManageBreaches: false,
    canViewAuditLog: false,
    canViewReports: false,
    canApproveRetentionDeletion: false,
    canArchiveAndPrint: true,
    canManageUsers: false,
    canManageTemplates: false,
    canManageSettings: false,
    canCreateBackup: false,
    canRestoreBackup: false,
  },
  doctor: {
    canRegisterPatients: false,
    canEditPatients: true,
    canImportPatients: false,
    canCaptureOpIpConsent: true,
    canCaptureOtConsent: true,
    canSignAsDoctor: true,
    canSignAsWitness: true,
    canWithdrawConsent: true,
    canDeclareEmergency: true,
    canManageRightsRequests: false,
    canManageBreaches: false,
    canViewAuditLog: false,
    canViewReports: true,
    canApproveRetentionDeletion: false,
    canArchiveAndPrint: true,
    canManageUsers: false,
    canManageTemplates: false,
    canManageSettings: false,
    canCreateBackup: false,
    canRestoreBackup: false,
  },
  dpo: {
    canRegisterPatients: false,
    canEditPatients: false,
    canImportPatients: false,
    canCaptureOpIpConsent: false,
    canCaptureOtConsent: false,
    canSignAsDoctor: false,
    canSignAsWitness: false,
    canWithdrawConsent: true,
    canDeclareEmergency: false,
    canManageRightsRequests: true,
    canManageBreaches: true,
    canViewAuditLog: true,
    canViewReports: true,
    canApproveRetentionDeletion: true,
    canArchiveAndPrint: true,
    canManageUsers: false,
    canManageTemplates: false,
    canManageSettings: false,
    canCreateBackup: true,
    canRestoreBackup: false,
  },
  medical_records: {
    canRegisterPatients: false,
    canEditPatients: false,
    canImportPatients: false,
    canCaptureOpIpConsent: false,
    canCaptureOtConsent: false,
    canSignAsDoctor: false,
    canSignAsWitness: false,
    canWithdrawConsent: false,
    canDeclareEmergency: false,
    canManageRightsRequests: false,
    canManageBreaches: false,
    canViewAuditLog: false,
    canViewReports: true,
    canApproveRetentionDeletion: false,
    canArchiveAndPrint: true,
    canManageUsers: false,
    canManageTemplates: false,
    canManageSettings: false,
    canCreateBackup: false,
    canRestoreBackup: false,
  },
};

export function getPermissions(role: UserRole): RolePermissions {
  return MATRIX[role];
}

export function canAccessConsentCategory(
  role: UserRole,
  patientType: 'OP' | 'IP' | 'OT' | 'Emergency'
): boolean {
  const perms = getPermissions(role);
  if (patientType === 'OT' || patientType === 'Emergency') {
    return perms.canCaptureOtConsent || perms.canCaptureOpIpConsent;
  }
  return perms.canCaptureOpIpConsent;
}
