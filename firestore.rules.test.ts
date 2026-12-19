/**
 * Firestore Security Rules Test Specification (Phase 0 TDD)
 * Verifies the "Dirty Dozen" adversarial payloads and authorized workflows
 * against firestore.rules invariants defined in security_spec.md.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: AdversarialCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Public Lead Create',
    operation: 'create',
    path: '/leads/lead_shadow_01',
    auth: null,
    payload: {
      name: 'Test User',
      email: 'test@example.com',
      phone: '',
      company: 'Acme',
      serviceType: 'Website',
      budgetRange: '₹20,000',
      timeline: '2 weeks',
      message: 'Need a business website.',
      status: 'new',
      source: 'contact_form',
      estimatedValue: 20000,
      currency: 'INR',
      assignedTo: 'Rahul Mishra',
      nextFollowUp: '',
      notes: '',
      consentAccepted: true,
      isAdmin: true, // Shadow field
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'State Shortcutting on Public Lead Create',
    operation: 'create',
    path: '/leads/lead_shortcut_02',
    auth: null,
    payload: {
      name: 'Test User',
      email: 'test@example.com',
      status: 'won', // Public must only submit 'new'
      source: 'contact_form',
      consentAccepted: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Missing Legal Consent on Public Lead Create',
    operation: 'create',
    path: '/leads/lead_noconsent_03',
    auth: null,
    payload: {
      name: 'Test User',
      email: 'test@example.com',
      status: 'new',
      source: 'contact_form',
      consentAccepted: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Oversized Message Resource Poisoning',
    operation: 'create',
    path: '/leads/lead_oversize_04',
    auth: null,
    payload: {
      name: 'Test User',
      email: 'test@example.com',
      message: 'A'.repeat(3000),
      status: 'new',
      source: 'contact_form',
      consentAccepted: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Client Timestamp Forgery on Page Visit',
    operation: 'create',
    path: '/page_visits/visit_forged_05',
    auth: null,
    payload: {
      path: '/',
      pageTitle: 'Home',
      referrer: 'Direct',
      deviceType: 'desktop',
      sessionId: 'sess_valid_123',
      screenWidth: 1440,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path Regex Injection on Page Visit',
    operation: 'create',
    path: '/page_visits/visit_xss_06',
    auth: null,
    payload: {
      path: '/<script>alert(1)</script>',
      pageTitle: 'Home',
      referrer: 'Direct',
      deviceType: 'desktop',
      sessionId: 'sess_valid_123',
      screenWidth: 1440,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Document ID Poisoning',
    operation: 'create',
    path: `/leads/${'x'.repeat(180)}`,
    auth: null,
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unverified Email Admin Spoof',
    operation: 'list',
    path: '/leads',
    auth: {
      uid: 'attacker_uid',
      email: 'n3rah.tech3@gmail.com',
      email_verified: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'PII Blanket Read by Non-Admin User',
    operation: 'get',
    path: '/leads/lead_001',
    auth: {
      uid: 'regular_user',
      email: 'visitor@example.com',
      email_verified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Self-Assigned Admin Escalation',
    operation: 'create',
    path: '/admins/regular_user',
    auth: {
      uid: 'regular_user',
      email: 'visitor@example.com',
      email_verified: true,
    },
    payload: {
      email: 'visitor@example.com',
      displayName: 'Attacker',
      role: 'owner',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Empty Line Items Poisoning on Quotation',
    operation: 'create',
    path: '/quotations/quote_empty_11',
    auth: {
      uid: 'admin_uid',
      email: 'mishra.rudresh057@gmail.com',
      email_verified: true,
    },
    payload: {
      quoteNumber: 'QT-2026-999',
      items: [],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immortal createdAt Tampering on Invoice Update',
    operation: 'update',
    path: '/invoices/inv_001',
    auth: {
      uid: 'admin_uid',
      email: 'mishra.rudresh057@gmail.com',
      email_verified: true,
    },
    payload: {
      createdAt: '2021-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
];
