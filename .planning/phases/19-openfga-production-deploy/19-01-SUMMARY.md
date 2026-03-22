# 19-01 Summary

## Outcome

Implemented the Phase 19 runtime boundary for OpenFGA:

- added the `auth` namespace to [infra/k8s/base/namespaces.yaml](/D:/Khanect%20OMNI/infra/k8s/base/namespaces.yaml)
- created the auth kustomize entrypoint at [infra/k8s/auth/kustomization.yaml](/D:/Khanect%20OMNI/infra/k8s/auth/kustomization.yaml)
- added the OpenFGA runtime bundle at [infra/k8s/auth/openfga.yaml](/D:/Khanect%20OMNI/infra/k8s/auth/openfga.yaml)
- wired staging rollout reconciliation into [deploy-staging.yaml](/D:/Khanect%20OMNI/.github/workflows/deploy-staging.yaml)
- wired production rollout reconciliation into [deploy-production.yaml](/D:/Khanect%20OMNI/.github/workflows/deploy-production.yaml)

## What Changed

The auth bundle now defines:

- a dedicated `auth`-namespace service account
- an OpenFGA migration job backed by a secret-provided Postgres URI
- a 2-replica internal-only OpenFGA deployment with health probes and metrics
- a ClusterIP service with no public ingress
- network policies limiting ingress to app and observability namespaces and egress to Postgres and DNS
- a PodDisruptionBudget and hostname spread/anti-affinity hints for the current two-node cluster

Both deploy workflows now:

- create the `auth` namespace explicitly
- apply `infra/k8s/auth`
- wait for the migration job and runtime rollout before continuing

## Verification

- `kubectl kustomize infra/k8s/auth`
- `rg -n "auth|infra/k8s/auth" .github/workflows/deploy-staging.yaml .github/workflows/deploy-production.yaml`

## Notes

- The manifest expects `openfga-db` and `openfga-runtime` secrets to exist in the `auth` namespace.
- This plan keeps OpenFGA internal-only and does not enable `enforce`.
