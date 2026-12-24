#!/bin/bash
# DITA election server: first setup on an Ubuntu VPS
set -e

if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env. Fill it in, then run this script again."
    exit 1
fi

if ! command -v docker-compose > /dev/null; then
    sudo apt update && sudo apt install -y docker.io docker-compose
    sudo systemctl enable --now docker
fi

# The server creates its own tables when it starts
sudo docker-compose up -d --build
echo "The election server is running on port 5000. Check it with: curl http://localhost:5000/api/election"
