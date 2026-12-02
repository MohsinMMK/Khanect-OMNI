import { describe, it, expect } from 'vite-plus/test';
import { decodeJwtPayload, readAppMetadataString, readTrustedJwtClaim } from '../jwt-claims.js';

function makeJwt(payload: unknown): string {
  const header = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0';
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.sig`;
}

describe('decodeJwtPayload', () => {
  it('decodes a base64url JSON object payload', () => {
    expect(decodeJwtPayload(makeJwt({ sub: 'u1', tenant_id: 't1' }))).toEqual({
      sub: 'u1',
      tenant_id: 't1',
    });
  });

  it('returns null for tokens that are not three parts', () => {
    expect(decodeJwtPayload('a.b')).toBeNull();
    expect(decodeJwtPayload('a.b.c.d')).toBeNull();
    expect(decodeJwtPayload('')).toBeNull();
  });

  it('returns null for an empty payload segment', () => {
    expect(decodeJwtPayload('header..sig')).toBeNull();
  });

  it('returns null for invalid base64 / JSON', () => {
    expect(decodeJwtPayload('eyJhbGciOiJub25lIn0.!!!.sig')).toBeNull();
    expect(decodeJwtPayload(`h.${Buffer.from('not json').toString('base64url')}.s`)).toBeNull();
  });

  it('returns null for non-object payloads', () => {
    expect(decodeJwtPayload(makeJwt('a string'))).toBeNull();
    expect(decodeJwtPayload(makeJwt([1, 2]))).toBeNull();
    expect(decodeJwtPayload(makeJwt(null))).toBeNull();
  });

  it('returns null for non-string input', () => {
    expect(decodeJwtPayload(undefined as unknown as string)).toBeNull();
  });
});

describe('readAppMetadataString', () => {
  it('reads non-empty string values', () => {
    expect(readAppMetadataString({ tenant_id: 't1' }, 'tenant_id')).toBe('t1');
  });

  it('ignores empty, whitespace and non-string values', () => {
    expect(readAppMetadataString({ tenant_id: '' }, 'tenant_id')).toBeNull();
    expect(readAppMetadataString({ tenant_id: '   ' }, 'tenant_id')).toBeNull();
    expect(readAppMetadataString({ tenant_id: 42 }, 'tenant_id')).toBeNull();
  });

  it('returns null for missing metadata objects', () => {
    expect(readAppMetadataString(undefined, 'tenant_id')).toBeNull();
    expect(readAppMetadataString(null, 'tenant_id')).toBeNull();
    expect(readAppMetadataString('nope', 'tenant_id')).toBeNull();
  });
});

describe('readTrustedJwtClaim', () => {
  it('reads app_metadata claims', () => {
    const token = makeJwt({ app_metadata: { tenant_id: 'tenant-app' } });
    expect(readTrustedJwtClaim(token, 'tenant_id')).toBe('tenant-app');
  });

  it('reads top-level custom claims', () => {
    const token = makeJwt({ tenant_id: 'tenant-top' });
    expect(readTrustedJwtClaim(token, 'tenant_id')).toBe('tenant-top');
  });

  it('prefers app_metadata over the top-level claim (top-level role is the Postgres role)', () => {
    const token = makeJwt({ role: 'authenticated', app_metadata: { role: 'provider' } });
    expect(readTrustedJwtClaim(token, 'role')).toBe('provider');
  });

  it('never reads user-editable user_metadata', () => {
    const token = makeJwt({
      user_metadata: { tenant_id: 'attacker-tenant', patient_id: 'other-patient', role: 'super_admin' },
    });
    expect(readTrustedJwtClaim(token, 'tenant_id')).toBeNull();
    expect(readTrustedJwtClaim(token, 'patient_id')).toBeNull();
    expect(readTrustedJwtClaim(token, 'role')).toBeNull();
  });

  it('ignores user_metadata even when trusted claims are also present', () => {
    const token = makeJwt({
      user_metadata: { tenant_id: 'attacker-tenant' },
      app_metadata: { tenant_id: 'real-tenant' },
    });
    expect(readTrustedJwtClaim(token, 'tenant_id')).toBe('real-tenant');
  });

  it('returns null for malformed tokens', () => {
    expect(readTrustedJwtClaim('garbage', 'tenant_id')).toBeNull();
  });
});
