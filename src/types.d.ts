// Type declarations for the Care Circle application

// Security-related types
export interface SecurityFeature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  features: string[];
  stats: Record<string, string>;
  enabled: boolean;
  toggle: (enabled: boolean) => void;
}

export interface SecurityMetric {
  title: string;
  value: string;
  description: string;
  color: string;
  icon: React.ReactNode;
}

export interface SecurityStep {
  label: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
}

export interface EncryptionConfig {
  algorithm: string;
  keySize: number;
  mode: string;
  padding: string;
}

export interface BlockchainConfig {
  network: string;
  consensus: string;
  nodes: number;
  smartContracts: string[];
}

export interface HIPAACompliance {
  privacyRule: boolean;
  securityRule: boolean;
  breachNotification: boolean;
  businessAssociateAgreements: boolean;
  riskAssessment: boolean;
  incidentResponse: boolean;
}

export interface PrivacySettings {
  dataAnonymization: boolean;
  consentManagement: boolean;
  rightToBeForgotten: boolean;
  dataMinimization: boolean;
  privacyByDesign: boolean;
  transparentPractices: boolean;
} 