#!/usr/bin/env bash
set -euo pipefail

KUBECTL_VERSION="${KUBECTL_VERSION:-v1.33.12}"
KUSTOMIZE_VERSION="${KUSTOMIZE_VERSION:-v5.8.1}"
ARCH="${ARCH:-amd64}"
OS="${OS:-linux}"

install_kubectl() {
  local base="https://dl.k8s.io/release/${KUBECTL_VERSION}/bin/${OS}/${ARCH}"
  curl -fsSLO "${base}/kubectl"
  curl -fsSLO "${base}/kubectl.sha256"
  echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
  chmod +x kubectl
  sudo install -m 0755 kubectl /usr/local/bin/kubectl
  rm -f kubectl kubectl.sha256
  kubectl version --client
}

install_kustomize() {
  local asset="kustomize_${KUSTOMIZE_VERSION}_${OS}_${ARCH}.tar.gz"
  local url="https://github.com/kubernetes-sigs/kustomize/releases/download/kustomize%2F${KUSTOMIZE_VERSION}/${asset}"
  local checksums_url="https://github.com/kubernetes-sigs/kustomize/releases/download/kustomize%2F${KUSTOMIZE_VERSION}/checksums.txt"
  curl -fsSLO "$url"
  curl -fsSLO "$checksums_url"
  grep " ${asset}$" checksums.txt | sha256sum --check
  tar -xzf "$asset" kustomize
  sudo install -m 0755 kustomize /usr/local/bin/kustomize
  rm -f "$asset" checksums.txt kustomize
  kustomize version
}

install_kubectl
install_kustomize
