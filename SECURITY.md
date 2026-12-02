# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in Khanect Omni Health, please report it responsibly:

1. **Email**: security@khanect.com
2. **Subject**: `[SECURITY] Khanect Omni Health - Brief description`
3. **Include**:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

## Response Timeline

- **Acknowledgment**: Within 48 hours
- **Initial assessment**: Within 5 business days
- **Fix deployment**: Based on severity (critical: 7 days, high: 30 days)

## Security Considerations

This is a healthcare application handling PHI (Protected Health Information):

- All data must remain in India (DPDP Act 2023 compliance)
- Multi-tenant isolation is enforced via RLS policies
- OpenFGA fine-grained authorization runs in `shadow` mode (decisions are logged, not enforced); `enforce` is blocked pending shadow-log review (see `config/openfga/lifecycle.json`)
- All PHI access is logged for audit

## Responsible Disclosure

Please do not publicly disclose security issues until we have had a chance to address them.
