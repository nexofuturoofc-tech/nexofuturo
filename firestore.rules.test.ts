/**
 * Security Rules Specification Verification Suite for Nexo Futuro
 * Evaluates the 12 adversarial payloads against Firestore rules invariants.
 */

export interface SecurityTestCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    collection: 'quote_requests',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Unauthenticated visitor attempts to list quote_requests containing PII.',
  },
  {
    id: 'DD-02',
    collection: 'quote_requests',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin authenticated user attempts to read a quote_request document.',
  },
  {
    id: 'DD-03',
    collection: 'clients',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'User with matching admin email but email_verified=false attempts to list clients.',
  },
  {
    id: 'DD-04',
    collection: 'quote_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Shadow field injection (isApproved: true) in quote creation payload.',
    payload: { isApproved: true, status: 'novo' },
  },
  {
    id: 'DD-05',
    collection: 'quote_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Visitor attempts to set status="aprovado" upon submitting quote.',
    payload: { status: 'aprovado' },
  },
  {
    id: 'DD-06',
    collection: 'quote_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Visitor injects non-empty adminNotes on quote creation.',
    payload: { adminNotes: 'Pre-approved by system' },
  },
  {
    id: 'DD-07',
    collection: 'quote_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Visitor submits forged createdAt instead of serverTimestamp().',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'DD-08',
    collection: 'quote_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'ID poisoning with invalid characters or >128 char document ID.',
  },
  {
    id: 'DD-09',
    collection: 'clients',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin attempts to create a record in clients collection.',
  },
  {
    id: 'DD-10',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Privilege escalation attempt writing own UID into admins collection.',
  },
  {
    id: 'DD-11',
    collection: 'services',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Visitor attempts to alter service catalog descriptions or active flags.',
  },
  {
    id: 'DD-12',
    collection: 'quote_requests',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Update payload attempts to mutate immutable createdAt field.',
  },
];
