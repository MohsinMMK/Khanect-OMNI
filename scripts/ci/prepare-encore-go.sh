#!/usr/bin/env bash
# Use Encore's official patched Go fork, rather than a vanilla runtime that
# lacks Encore hooks. Must run before the first daemon on a clean CI runner.
set -euo pipefail

: "${RUNNER_TEMP:?RUNNER_TEMP is required}"
: "${GITHUB_ENV:?GITHUB_ENV is required}"

toolchain_dir="${RUNNER_TEMP}/omni-encore-go-1.27.3"
archive="${toolchain_dir}/linux_x86-64.tar.gz"
mkdir -p "$toolchain_dir"
curl --fail --location --connect-timeout 30 --max-time 300 \
  https://github.com/encoredev/go/releases/download/encore-go1.27.3/linux_x86-64.tar.gz \
  --output "$archive"
echo "0c03bef2ade8557fc29a7af8f9183fd1935a75933a7a723bfd49cd4bf1052f00  $archive" > "${toolchain_dir}/checksums.txt"
sha256sum -c "${toolchain_dir}/checksums.txt"
tar -xzf "$archive" -C "$toolchain_dir"
"${toolchain_dir}/encore-go/bin/go" version
echo "ENCORE_GOROOT=${toolchain_dir}/encore-go" >> "$GITHUB_ENV"
