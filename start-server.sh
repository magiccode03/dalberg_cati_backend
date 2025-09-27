#!/bin/bash

# Kill any existing Node.js processes
pkill -f "node.*dist/index.js" 2>/dev/null || true

# Wait a moment
sleep 2

# Start the server
echo "Starting ConvergentView Portal Backend..."
npm start
