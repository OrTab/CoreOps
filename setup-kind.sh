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

echo "Installing Helm chart..."
helm dependency update ./helm
helm install coreops ./helm || helm upgrade --install coreops ./helm

echo "Setup complete!" 