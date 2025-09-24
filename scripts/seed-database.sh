#!/bin/bash

# Database Seeding Script for ConvergentView Portal
# This script helps you seed the MySQL database with initial data

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
MYSQL_HOST=${MYSQL_HOST:-localhost}
MYSQL_PORT=${MYSQL_PORT:-3306}
MYSQL_USER=${MYSQL_USER:-root}
MYSQL_DATABASE=${MYSQL_DATABASE:-convergentview_portal}

echo -e "${BLUE}🚀 ConvergentView Portal Database Seeding${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Check if MySQL is available
if ! command -v mysql &> /dev/null; then
    echo -e "${RED}❌ MySQL client not found. Please install MySQL client.${NC}"
    exit 1
fi

# Check if Node.js is available (for the advanced seeding script)
if command -v node &> /dev/null; then
    echo -e "${GREEN}✅ Node.js found - using advanced seeding script${NC}"
    echo -e "${YELLOW}📄 Running: node scripts/seed-database.js${NC}\n"
    node scripts/seed-database.js
else
    echo -e "${YELLOW}⚠️  Node.js not found - using basic MySQL seeding${NC}\n"
    
    # Prompt for MySQL password
    echo -e "${BLUE}🔐 Enter MySQL password for user '${MYSQL_USER}':${NC}"
    read -s MYSQL_PASSWORD
    echo
    
    # Check if database exists
    echo -e "${BLUE}🔍 Checking if database exists...${NC}"
    if mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "USE $MYSQL_DATABASE;" 2>/dev/null; then
        echo -e "${GREEN}✅ Database '$MYSQL_DATABASE' exists${NC}"
    else
        echo -e "${RED}❌ Database '$MYSQL_DATABASE' does not exist${NC}"
        echo -e "${YELLOW}💡 Please create the database first:${NC}"
        echo -e "   mysql -u $MYSQL_USER -p -e \"CREATE DATABASE $MYSQL_DATABASE;\""
        exit 1
    fi
    
    # Check if tables exist
    echo -e "${BLUE}🔍 Checking if tables exist...${NC}"
    TABLE_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$MYSQL_DATABASE' AND table_name IN ('roles', 'features', 'pages', 'api_endpoints', 'users');" -s -N 2>/dev/null || echo "0")
    
    if [ "$TABLE_COUNT" -lt 5 ]; then
        echo -e "${RED}❌ Required tables do not exist${NC}"
        echo -e "${YELLOW}💡 Please run the table creation script first:${NC}"
        echo -e "   mysql -u $MYSQL_USER -p $MYSQL_DATABASE < database/init/01_create_tables.sql"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Required tables exist${NC}"
    
    # Check if seed data already exists
    echo -e "${BLUE}🔍 Checking for existing seed data...${NC}"
    ROLES_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM roles;" -s -N 2>/dev/null || echo "0")
    
    if [ "$ROLES_COUNT" -gt 0 ]; then
        echo -e "${YELLOW}⚠️  Seed data already exists in the database${NC}"
        echo -e "${YELLOW}   Found $ROLES_COUNT roles in the database${NC}"
        echo -e "${BLUE}   Do you want to continue and potentially add duplicate data? (y/N):${NC}"
        read -r answer
        if [[ ! "$answer" =~ ^[Yy]$ ]]; then
            echo -e "${RED}❌ Seeding cancelled by user${NC}"
            exit 0
        fi
    fi
    
    # Run seed files
    echo -e "${BLUE}📄 Executing seed data files...${NC}"
    
    echo -e "${YELLOW}   📄 Running: 02_seed_data.sql${NC}"
    if mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" < database/init/02_seed_data.sql; then
        echo -e "${GREEN}   ✅ 02_seed_data.sql completed successfully${NC}"
    else
        echo -e "${RED}   ❌ Failed to execute 02_seed_data.sql${NC}"
        exit 1
    fi
    
    echo -e "${YELLOW}   📄 Running: 03_create_super_admin.sql${NC}"
    if mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" < database/init/03_create_super_admin.sql; then
        echo -e "${GREEN}   ✅ 03_create_super_admin.sql completed successfully${NC}"
    else
        echo -e "${RED}   ❌ Failed to execute 03_create_super_admin.sql${NC}"
        exit 1
    fi
    
    # Verify seeding
    echo -e "${BLUE}🔍 Verifying seed data...${NC}"
    ROLES_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM roles;" -s -N 2>/dev/null || echo "0")
    FEATURES_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM features;" -s -N 2>/dev/null || echo "0")
    PAGES_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM pages;" -s -N 2>/dev/null || echo "0")
    API_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM api_endpoints;" -s -N 2>/dev/null || echo "0")
    USERS_COUNT=$(mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM users;" -s -N 2>/dev/null || echo "0")
    
    echo -e "${BLUE}📊 Final database state:${NC}"
    echo -e "   - Roles: $ROLES_COUNT"
    echo -e "   - Features: $FEATURES_COUNT"
    echo -e "   - Pages: $PAGES_COUNT"
    echo -e "   - API Endpoints: $API_COUNT"
    echo -e "   - Users: $USERS_COUNT"
    
    # Show Super Admin credentials
    echo -e "${BLUE}👤 Super Admin credentials:${NC}"
    echo -e "${YELLOW}   Email: superadmin@convergentview.com${NC}"
    echo -e "${YELLOW}   Password: SuperAdmin123!${NC}"
    echo -e "${RED}   ⚠️  Please change this password immediately after first login!${NC}"
fi

echo -e "\n${GREEN}✅ Database seeding completed successfully!${NC}"
echo -e "\n${BLUE}🎯 Next steps:${NC}"
echo -e "   1. Start your application server"
echo -e "   2. Login with Super Admin credentials"
echo -e "   3. Change the default password"
echo -e "   4. Create additional users as needed"
echo -e "\n${BLUE}🚀 Happy coding!${NC}"
