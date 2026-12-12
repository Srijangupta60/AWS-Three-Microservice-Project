
#!/usr/bin/env bash

set -Eeuo pipefail

: "${ECR_REGISTRY:?ECR_REGISTRY environment variable is required}"
: "${IMAGE_TAG:?IMAGE_TAG environment variable is required}"

echo "========================================"
echo " MEDICAP - Push Images to Amazon ECR"
echo " Registry: ${ECR_REGISTRY}"
echo " Image tag: ${IMAGE_TAG}"
echo "========================================"

# Local image name -> ECR repository name
declare -A images=(
  ["medicap-auth-service"]="medicap/auth-service"
  ["medicap-medicine-service"]="medicap/medicine-service"
  ["medicap-payment-service"]="medicap/payment-service"
  ["medicap-frontend"]="medicap/frontend"
)

for local_name in "${!images[@]}"; do
  repository="${images[$local_name]}"

  local_image="${local_name}:${IMAGE_TAG}"
  remote_image="${ECR_REGISTRY}/${repository}:${IMAGE_TAG}"

  echo "Checking local image: ${local_image}"

  docker image inspect "${local_image}" >/dev/null

  echo "Tagging image: ${remote_image}"
  docker tag "${local_image}" "${remote_image}"

  echo "Pushing image: ${remote_image}"
  docker push "${remote_image}"

  echo "Successfully pushed ${remote_image}"
done

echo "========================================"
echo " All MEDICAP images pushed successfully!"
echo "========================================"
