#!/bin/bash
set -e

# Change directory to backend root
cd "$(dirname "$0")"

# Safely load .env without parameter expansion issues (protects special characters like '$')
if [ -f .env ]; then
  echo "Loading configuration from backend/.env..."
  set -a
  while IFS='=' read -r key value || [ -n "$key" ]; do
    [[ $key =~ ^[[:space:]]*# ]] && continue
    [[ -z "$key" ]] && continue
    key=$(echo "$key" | xargs)
    value=$(echo "$value" | tr -d '\r')
    export "$key"="$value"
  done < .env
  set +a
fi

echo "Starting CampusFind Backend on port ${PORT:-8080}..."
./mvnw spring-boot:run
