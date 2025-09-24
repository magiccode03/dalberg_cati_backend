#!/bin/bash

# Clean Install Script for ConvergentView Portal
# This script removes deprecated packages and installs updated dependencies

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🧹 Cleaning and Updating Dependencies${NC}"
echo -e "${BLUE}====================================${NC}\n"

# Check if package-lock.json exists
if [ -f "package-lock.json" ]; then
    echo -e "${YELLOW}📦 Removing package-lock.json...${NC}"
    rm package-lock.json
fi

# Check if node_modules exists
if [ -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Removing node_modules...${NC}"
    rm -rf node_modules
fi

# Check if npm cache needs clearing
echo -e "${YELLOW}🧹 Clearing npm cache...${NC}"
npm cache clean --force

echo -e "${GREEN}✅ Cleanup completed${NC}\n"

# Install dependencies
echo -e "${BLUE}📦 Installing updated dependencies...${NC}"
npm install

echo -e "${GREEN}✅ Dependencies installed successfully!${NC}\n"

# Check for remaining deprecated packages
echo -e "${BLUE}🔍 Checking for remaining deprecated packages...${NC}"
npm audit --audit-level moderate

echo -e "\n${GREEN}🎉 Clean install completed!${NC}"
echo -e "${BLUE}💡 Next steps:${NC}"
echo -e "   1. Test the application: npm run dev"
echo -e "   2. Run database seeding: node scripts/seed-database.js"
echo -e "   3. Start developing!"
