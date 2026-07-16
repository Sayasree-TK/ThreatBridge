/**
 * Risk Scoring Engine
 * Calculates risk scores based on detection rules and behavioral analytics
 */

export type RiskLevel = "safe" | "medium" | "high" | "critical";

export interface RiskFactors {
  loginRisk: number;
  transactionRisk: number;
  deviceRisk: number;
  behaviorRisk: number;
  cyberAlertRisk: number;
}

export interface RiskResult {
  totalScore: number;
  confidence: number;
  factors: RiskFactors;
  level: RiskLevel;
  triggeredRules: string[];
  primaryConcerns: string[];
}

/**
 * Calculate risk score from factors
 * Uses weighted average:
 * - Login Risk: 25%
 * - Transaction Risk: 30%
 * - Device Risk: 20%
 * - Behavior Risk: 15%
 * - Cyber Alert Risk: 10%
 */
export function calculateRiskScore(factors: RiskFactors): number {
  const weighted =
    factors.loginRisk * 0.25 +
    factors.transactionRisk * 0.3 +
    factors.deviceRisk * 0.2 +
    factors.behaviorRisk * 0.15 +
    factors.cyberAlertRisk * 0.1;

  // Normalize to 0-100
  return Math.min(100, Math.round(weighted));
}

/**
 * Determine risk level from score
 */
export function getRiskLevel(score: number): RiskLevel {
  if (score <= 30) return "safe";
  if (score <= 60) return "medium";
  if (score <= 80) return "high";
  return "critical";
}

/**
 * Detection Rules Engine
 */
export const detectionRules = {
  // Login Rules
  failedLogins: {
    id: "failed_logins",
    name: "Failed Login Attempts",
    check: (failedCount: number) => failedCount > 5,
    riskIncrease: (count: number) => Math.min(50, 5 + count * 5),
  },

  newCountryLogin: {
    id: "new_country",
    name: "New Country Login",
    check: (isNewCountry: boolean) => isNewCountry,
    riskIncrease: () => 25,
  },

  newDeviceLogin: {
    id: "new_device",
    name: "New Device Login",
    check: (isNewDevice: boolean) => isNewDevice,
    riskIncrease: () => 20,
  },

  impossibleTravel: {
    id: "impossible_travel",
    name: "Impossible Travel",
    check: (distance: number, timeMinutes: number) =>
      distance > 1000 && timeMinutes < 30,
    riskIncrease: () => 35,
  },

  // Transaction Rules
  highTransaction: {
    id: "high_transaction",
    name: "High Transaction Amount",
    check: (amount: number) => amount > 70000,
    riskIncrease: (amount: number) =>
      Math.min(40, 20 + (amount - 70000) / 10000),
  },

  unusualHours: {
    id: "unusual_hours",
    name: "Unusual Transaction Hours",
    check: (hour: number) => hour >= 0 && hour < 6,
    riskIncrease: () => 15,
  },

  velocitySpike: {
    id: "velocity_spike",
    name: "Transaction Velocity Spike",
    check: (txnCount: number, timeWindow: number) =>
      txnCount > 5 && timeWindow < 5,
    riskIncrease: (count: number) => Math.min(40, 20 + count * 5),
  },

  // Device Rules
  deviceMismatch: {
    id: "device_mismatch",
    name: "Device Fingerprint Mismatch",
    check: (isMismatch: boolean) => isMismatch,
    riskIncrease: () => 20,
  },

  multipleDevices: {
    id: "multiple_devices",
    name: "Multiple Concurrent Devices",
    check: (deviceCount: number) => deviceCount > 3,
    riskIncrease: (count: number) => Math.min(30, count * 5),
  },

  // Behavior Rules
  suspiciousBeneficiary: {
    id: "suspicious_beneficiary",
    name: "Suspicious Beneficiary",
    check: (isNewBeneficiary: boolean) => isNewBeneficiary,
    riskIncrease: () => 25,
  },

  linkedAccounts: {
    id: "linked_accounts",
    name: "Multiple Linked Accounts",
    check: (linkedCount: number) => linkedCount > 2,
    riskIncrease: (count: number) => Math.min(35, 20 + count * 5),
  },

  dormantActivity: {
    id: "dormant_activity",
    name: "Sudden Activity After Dormancy",
    check: (dormantDays: number) => dormantDays > 14,
    riskIncrease: () => 20,
  },

  // Cyber Rules
  cyberAlert: {
    id: "cyber_alert",
    name: "Cybersecurity Alert Correlation",
    check: (hasAlert: boolean) => hasAlert,
    riskIncrease: () => 30,
  },

  malwareDetection: {
    id: "malware",
    name: "Malware Detection",
    check: (detected: boolean) => detected,
    riskIncrease: () => 40,
  },

  phishingAttempt: {
    id: "phishing",
    name: "Phishing Attempt",
    check: (detected: boolean) => detected,
    riskIncrease: () => 25,
  },
};

/**
 * Evaluate a set of risk factors
 */
export function evaluateRisk(input: {
  failedLogins?: number;
  newCountry?: boolean;
  newDevice?: boolean;
  impossibleTravel?: { distance: number; timeMinutes: number };
  transactionAmount?: number;
  transactionHour?: number;
  velocitySpike?: { count: number; timeWindow: number };
  deviceMismatch?: boolean;
  concurrentDevices?: number;
  newBeneficiary?: boolean;
  linkedAccounts?: number;
  dormantDays?: number;
  cyberAlert?: boolean;
  malware?: boolean;
  phishing?: boolean;
  baselineDeviation?: number;
}): RiskResult {
  const factors: RiskFactors = {
    loginRisk: 0,
    transactionRisk: 0,
    deviceRisk: 0,
    behaviorRisk: 0,
    cyberAlertRisk: 0,
  };

  const triggeredRules: string[] = [];

  // Evaluate login rules
  if (input.failedLogins && detectionRules.failedLogins.check(input.failedLogins)) {
    factors.loginRisk += detectionRules.failedLogins.riskIncrease(
      input.failedLogins
    );
    triggeredRules.push(detectionRules.failedLogins.id);
  }

  if (input.newCountry && detectionRules.newCountryLogin.check(true)) {
    factors.loginRisk += detectionRules.newCountryLogin.riskIncrease();
    triggeredRules.push(detectionRules.newCountryLogin.id);
  }

  if (input.newDevice && detectionRules.newDeviceLogin.check(true)) {
    factors.loginRisk += detectionRules.newDeviceLogin.riskIncrease();
    triggeredRules.push(detectionRules.newDeviceLogin.id);
  }

  if (
    input.impossibleTravel &&
    detectionRules.impossibleTravel.check(
      input.impossibleTravel.distance,
      input.impossibleTravel.timeMinutes
    )
  ) {
    factors.loginRisk += detectionRules.impossibleTravel.riskIncrease();
    triggeredRules.push(detectionRules.impossibleTravel.id);
  }

  // Evaluate transaction rules
  if (
    input.transactionAmount &&
    detectionRules.highTransaction.check(input.transactionAmount)
  ) {
    factors.transactionRisk += detectionRules.highTransaction.riskIncrease(
      input.transactionAmount
    );
    triggeredRules.push(detectionRules.highTransaction.id);
  }

  if (
    input.transactionHour !== undefined &&
    detectionRules.unusualHours.check(input.transactionHour)
  ) {
    factors.transactionRisk += detectionRules.unusualHours.riskIncrease();
    triggeredRules.push(detectionRules.unusualHours.id);
  }

  if (
    input.velocitySpike &&
    detectionRules.velocitySpike.check(
      input.velocitySpike.count,
      input.velocitySpike.timeWindow
    )
  ) {
    factors.transactionRisk += detectionRules.velocitySpike.riskIncrease(
      input.velocitySpike.count
    );
    triggeredRules.push(detectionRules.velocitySpike.id);
  }

  // Evaluate device rules
  if (input.deviceMismatch && detectionRules.deviceMismatch.check(true)) {
    factors.deviceRisk += detectionRules.deviceMismatch.riskIncrease();
    triggeredRules.push(detectionRules.deviceMismatch.id);
  }

  if (
    input.concurrentDevices &&
    detectionRules.multipleDevices.check(input.concurrentDevices)
  ) {
    factors.deviceRisk += detectionRules.multipleDevices.riskIncrease(
      input.concurrentDevices
    );
    triggeredRules.push(detectionRules.multipleDevices.id);
  }

  // Evaluate behavior rules
  if (input.newBeneficiary && detectionRules.suspiciousBeneficiary.check(true)) {
    factors.behaviorRisk += detectionRules.suspiciousBeneficiary.riskIncrease();
    triggeredRules.push(detectionRules.suspiciousBeneficiary.id);
  }

  if (
    input.linkedAccounts &&
    detectionRules.linkedAccounts.check(input.linkedAccounts)
  ) {
    factors.behaviorRisk += detectionRules.linkedAccounts.riskIncrease(
      input.linkedAccounts
    );
    triggeredRules.push(detectionRules.linkedAccounts.id);
  }

  if (
    input.dormantDays &&
    detectionRules.dormantActivity.check(input.dormantDays)
  ) {
    factors.behaviorRisk += detectionRules.dormantActivity.riskIncrease();
    triggeredRules.push(detectionRules.dormantActivity.id);
  }

  // Evaluate cyber rules
  if (input.cyberAlert && detectionRules.cyberAlert.check(true)) {
    factors.cyberAlertRisk += detectionRules.cyberAlert.riskIncrease();
    triggeredRules.push(detectionRules.cyberAlert.id);
  }

  if (input.malware && detectionRules.malwareDetection.check(true)) {
    factors.cyberAlertRisk += detectionRules.malwareDetection.riskIncrease();
    triggeredRules.push(detectionRules.malwareDetection.id);
  }

  if (input.phishing && detectionRules.phishingAttempt.check(true)) {
    factors.cyberAlertRisk += detectionRules.phishingAttempt.riskIncrease();
    triggeredRules.push(detectionRules.phishingAttempt.id);
  }

  // Normalize factors to 0-100
  Object.keys(factors).forEach((key) => {
    factors[key as keyof RiskFactors] = Math.min(
      100,
      factors[key as keyof RiskFactors]
    );
  });

  const totalScore = calculateRiskScore(factors);
  const level = getRiskLevel(totalScore);

  return {
    totalScore,
    confidence: 0.85 + triggeredRules.length * 0.01,
    factors,
    level,
    triggeredRules,
    primaryConcerns: triggeredRules.slice(0, 3).map((id) => {
      const rule = Object.values(detectionRules).find((r) => r.id === id);
      return rule?.name || id;
    }),
  };
}
