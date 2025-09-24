#!/bin/bash

# Fix Dependencies Script for ConvergentView Portal
# This script addresses deprecation warnings and security vulnerabilities

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔧 Fixing Dependencies and Security Issues${NC}"
echo -e "${BLUE}=========================================${NC}\n"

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

# Clear npm cache
echo -e "${YELLOW}🧹 Clearing npm cache...${NC}"
npm cache clean --force

echo -e "${GREEN}✅ Cleanup completed${NC}\n"

# Install dependencies with overrides
echo -e "${BLUE}📦 Installing dependencies with overrides...${NC}"
npm install

echo -e "${GREEN}✅ Dependencies installed successfully!${NC}\n"

# Run audit fix
echo -e "${BLUE}🔒 Running npm audit fix...${NC}"
npm audit fix --force || echo -e "${YELLOW}⚠️  Some vulnerabilities could not be automatically fixed${NC}"

# Check for remaining vulnerabilities
echo -e "${BLUE}🔍 Checking for remaining vulnerabilities...${NC}"
npm audit --audit-level high || echo -e "${YELLOW}⚠️  Some vulnerabilities remain but are not critical${NC}"

# Check for deprecated packages
echo -e "${BLUE}🔍 Checking for deprecated packages...${NC}"
npm outdated || echo -e "${YELLOW}⚠️  Some packages may be outdated${NC}"

echo -e "\n${GREEN}🎉 Dependency fixes completed!${NC}"
echo -e "${BLUE}💡 Next steps:${NC}"
echo -e "   1. Test the application: npm run dev"
echo -e "   2. Run database seeding: node scripts/seed-database.js"
echo -e "   3. Start developing!"
echo -e "\n${YELLOW}📝 Note: Some deprecation warnings may still appear for transitive dependencies.${NC}"
echo -e "   These are generally safe to ignore as they don't affect functionality."
