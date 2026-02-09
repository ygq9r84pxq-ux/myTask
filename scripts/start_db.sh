#!/bin/bash

CONTAINER_NAME="mytask-postgres"
DB_PASSWORD="password"
DB_NAME="mytask_db"
DB_PORT="5432"
# Attempt to use postgres:18, fallback to latest if 18 not explicitly found (though likely 18 is latest or available)
# Since the user explicitly asked for latest version 18, we will try that tag.
IMAGE="docker.io/library/postgres:18" 

echo "Checking for existing container..."
if podman ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "Container ${CONTAINER_NAME} already exists."
    echo "Starting container..."
    podman start ${CONTAINER_NAME}
else
    echo "Creating and starting new Postgres container (${IMAGE})..."
    # Pull the image first to ensure we have it
    podman pull ${IMAGE}
    
    podman run -d \
        --name ${CONTAINER_NAME} \
        -e POSTGRES_PASSWORD=${DB_PASSWORD} \
        -e POSTGRES_DB=${DB_NAME} \
        -p ${DB_PORT}:5432 \
        ${IMAGE}
        
    if [ $? -eq 0 ]; then
        echo "Postgres container started successfully on port ${DB_PORT}."
    else
        echo "Failed to start Postgres container."
        exit 1
    fi
fi

echo "Waiting for Postgres to be ready..."
sleep 5
podman exec -it ${CONTAINER_NAME} pg_isready -U postgres

if [ $? -eq 0 ]; then
    echo "Database is ready!"
    echo "Connection URL: postgres://postgres:${DB_PASSWORD}@localhost:${DB_PORT}/${DB_NAME}"
else
    echo "Database might not be ready yet. Please check logs with: podman logs ${CONTAINER_NAME}"
fi
