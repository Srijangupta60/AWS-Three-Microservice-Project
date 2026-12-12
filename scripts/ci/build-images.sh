
#!/usr/bin/env bash

set -Eeuo pipefail

: "${IMAGE_TAG:?IMAGE_TAG environment variable is required}"

echo "========================================"
echo " MEDICAP Docker Image Build"
echo " Image tag: ${IMAGE_TAG}"
echo "========================================"

echo "Building Auth Service..."
docker build \
  -t "medicap-auth-service:${IMAGE_TAG}" \
  ./services/auth-service

echo "Building Medicine Service..."
docker build \
  -t "medicap-medicine-service:${IMAGE_TAG}" \
  ./services/medicine-service

echo "Building Payment Service..."
docker build \
  -t "medicap-payment-service:${IMAGE_TAG}" \
  ./services/payment-service

echo "Building Frontend..."
docker build \
  -t "medicap-frontend:${IMAGE_TAG}" \
  ./frontend

echo "========================================"
echo " All four images built successfully!"
echo "========================================"

docker images | grep "${IMAGE_TAG}"
