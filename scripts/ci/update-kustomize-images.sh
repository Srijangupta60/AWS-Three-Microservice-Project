
#!/usr/bin/env bash

set -Eeuo pipefail

: "${DEPLOY_ENV:?DEPLOY_ENV is required (dev, qe or prod)}"
: "${ECR_REGISTRY:?ECR_REGISTRY is required}"
: "${IMAGE_TAG:?IMAGE_TAG is required}"

# Validate deployment environment
case "${DEPLOY_ENV}" in
  dev|qe|prod)
    ;;
  *)
    echo "ERROR: Invalid environment: ${DEPLOY_ENV}"
    echo "Allowed environments: dev, qe, prod"
    exit 1
    ;;
esac

# Locate repository root
REPO_ROOT="$(git rev-parse --show-toplevel)"
OVERLAY_DIR="${REPO_ROOT}/kubernetes/overlays/${DEPLOY_ENV}"

if [[ ! -f "${OVERLAY_DIR}/kustomization.yaml" ]]; then
  echo "ERROR: Kustomization file not found: ${OVERLAY_DIR}"
  exit 1
fi

echo "========================================"
echo " MEDICAP - Update Kubernetes Images"
echo " Environment: ${DEPLOY_ENV}"
echo " Image tag: ${IMAGE_TAG}"
echo "========================================"

cd "${OVERLAY_DIR}"

# Update all four image references in the selected overlay
kustomize edit set image \
  "medicap-auth-service=${ECR_REGISTRY}/medicap/auth-service:${IMAGE_TAG}" \
  "medicap-medicine-service=${ECR_REGISTRY}/medicap/medicine-service:${IMAGE_TAG}" \
  "medicap-payment-service=${ECR_REGISTRY}/medicap/payment-service:${IMAGE_TAG}" \
  "medicap-frontend=${ECR_REGISTRY}/medicap/frontend:${IMAGE_TAG}"

# Validate the updated Kubernetes manifests
kustomize build . > /dev/null

echo "========================================"
echo " Image references updated successfully!"
echo " Environment: ${DEPLOY_ENV}"
echo "========================================"

git -C "${REPO_ROOT}" diff -- \
  "kubernetes/overlays/${DEPLOY_ENV}/kustomization.yaml"
