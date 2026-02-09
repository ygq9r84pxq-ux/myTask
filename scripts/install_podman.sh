#!/bin/bash

# Update package list
echo "Updating package list..."
sudo apt-get update

# Install Podman
echo "Installing Podman..."
sudo apt-get install -y podman

# Verify installation
echo "Verifying Podman installation..."
podman --version

if [ $? -eq 0 ]; then
    echo "Podman installed successfully!"
else
    echo "Podman installation failed."
    exit 1
fi
