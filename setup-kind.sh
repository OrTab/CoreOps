set -e

# Build images using existing docker-compose.yml
echo "Building Docker images..."
docker-compose build

# Get image names with registry prefix
REGISTRY=${REGISTRY:-coreops}
VERSION=${VERSION:-latest}
SERVER_IMAGE="${REGISTRY}/server:${VERSION}"
WORKERS_IMAGE="${REGISTRY}/workers:${VERSION}"
CRON_IMAGE="${REGISTRY}/cron:${VERSION}"

echo "Creating Kind cluster..."
kind delete cluster --name coreops || true
kind create cluster --config kind-config.yaml

echo "Loading images into Kind..."
kind load docker-image ${SERVER_IMAGE} --name coreops
kind load docker-image ${WORKERS_IMAGE} --name coreops
kind load docker-image ${CRON_IMAGE} --name coreops

echo "Sourcing environment variables from .env file..."
if [ -f "./helm/.env" ]; then
  source ./helm/.env
  echo "Environment variables loaded successfully."
else
  echo "Warning: ./helm/.env file not found. Environment variables may not be available for Helm."
fi

echo "Installing Helm chart..."
helm dependency update ./helm
helm install coreops ./helm \
  --set rabbitmq.auth.username="${RABBITMQ_USERNAME}" \
  --set rabbitmq.auth.password="${RABBITMQ_PASSWORD}" \
  || helm upgrade --install coreops ./helm \
  --set rabbitmq.username="${RABBITMQ_USERNAME}" \
  --set rabbitmq.password="${RABBITMQ_PASSWORD}"

echo "Setup complete!" 