# GitHub Secrets Documentation

This document lists all required GitHub Secrets for the CI/CD pipelines to function correctly.

## Required Secrets

### DigitalOcean / Kubernetes Deployment

| Secret Name | Description | How to Obtain |
|-------------|-------------|---------------|
| `DIGITALOCEAN_ACCESS_TOKEN` | DigitalOcean API token | [DO Cloud Console → API](https://cloud.digitalocean.com/account/api/tokens) |
| `DOKS_CLUSTER_ID` | Production Kubernetes cluster ID | `doctl kubernetes cluster list` |

### Backend (Encore.go)

| Secret Name | Description | How to Obtain |
|-------------|-------------|---------------|
| `ENCORE_AUTH_KEY` | Encore CLI authentication key | [Encore Cloud → Settings](https://app.encore.dev/) |

## Setting Up Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret name and value

## Environment-Specific Secrets

All deployments target the production environment:

- `DOKS_CLUSTER_ID` - Used for all production deployments

## Verifying Secrets

To check if secrets are configured (without revealing values):

```bash
# This will show which secrets are missing in CI logs
git push origin HEAD:ci/test-secrets
```

## Security Notes

- Never commit secrets to the repository
- Rotate tokens periodically
- Use least-privilege access for all tokens
