#!/bin/bash

# =============================================================================
# Role Seeding Script for ConvergentView Portal
# =============================================================================
# This script seeds the database with predefined roles
# =============================================================================

# Default values
HOST="localhost"
PORT="3306"
DATABASE="convergentview_portal"
USERNAME="root"
PASSWORD=""

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--host)
            HOST="$2"
            shift 2
            ;;
        -P|--port)
            PORT="$2"
            shift 2
            ;;
        -d|--database)
            DATABASE="$2"
            shift 2
            ;;
        -u|--username)
            USERNAME="$2"
            shift 2
            ;;
        -p|--password)
            PASSWORD="$2"
            shift 2
            ;;
        --help)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  -h, --host HOST       MySQL host (default: localhost)"
            echo "  -P, --port PORT       MySQL port (default: 3306)"
            echo "  -d, --database DB     Database name (default: convergentview_portal)"
            echo "  -u, --username USER   MySQL username (default: root)"
            echo "  -p, --password PASS   MySQL password (default: empty)"
            echo "  --help                Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0                                    # Use defaults"
            echo "  $0 -h localhost -u root -p mypass    # Custom connection"
            echo "  $0 -d my_database -u admin -p pass   # Custom database"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

echo -e "${CYAN}=============================================================================${NC}"
echo -e "${CYAN}ConvergentView Portal - Role Seeding Script${NC}"
echo -e "${CYAN}=============================================================================${NC}"
echo ""

# Check if MySQL client is available
if ! command -v mysql &> /dev/null; then
    echo -e "${RED}✗ MySQL client not found. Please install MySQL client.${NC}"
    echo -e "${YELLOW}Ubuntu/Debian: sudo apt-get install mysql-client${NC}"
    echo -e "${YELLOW}CentOS/RHEL: sudo yum install mysql${NC}"
    echo -e "${YELLOW}macOS: brew install mysql-client${NC}"
    exit 1
fi

echo -e "${YELLOW}Checking MySQL connection...${NC}"

# Test MySQL connection
if [ -z "$PASSWORD" ]; then
    MYSQL_CMD="mysql -h $HOST -P $PORT -u $USERNAME"
else
    MYSQL_CMD="mysql -h $HOST -P $PORT -u $USERNAME -p$PASSWORD"
fi

if ! $MYSQL_CMD -e "USE $DATABASE;" 2>/dev/null; then
    echo -e "${RED}✗ MySQL connection failed${NC}"
    echo -e "${YELLOW}Please ensure:${NC}"
    echo -e "${YELLOW}1. MySQL server is running${NC}"
    echo -e "${YELLOW}2. Database '$DATABASE' exists${NC}"
    echo -e "${YELLOW}3. User '$USERNAME' has proper permissions${NC}"
    echo -e "${YELLOW}4. Connection parameters are correct${NC}"
    exit 1
fi

echo -e "${GREEN}✓ MySQL connection successful${NC}"

# Get the script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
SEED_FILE="$PROJECT_ROOT/database/init/04_seed_roles.sql"

# Check if seed file exists
if [ ! -f "$SEED_FILE" ]; then
    echo -e "${RED}✗ Seed file not found: $SEED_FILE${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Seed file found: $SEED_FILE${NC}"

# Execute the SQL file
echo ""
echo -e "${YELLOW}Executing role seeding script...${NC}"

if $MYSQL_CMD "$DATABASE" < "$SEED_FILE"; then
    echo -e "${GREEN}✓ Role seeding completed successfully!${NC}"
else
    echo -e "${RED}✗ Role seeding failed${NC}"
    exit 1
fi

# Verify the roles were created
echo ""
echo -e "${YELLOW}Verifying roles...${NC}"

VERIFY_QUERY="SELECT id, name, display_name, description, level, is_active, created_at FROM roles ORDER BY level DESC, name ASC;"

echo ""
echo -e "${CYAN}Created Roles:${NC}"
echo -e "${CYAN}==============${NC}"

$MYSQL_CMD "$DATABASE" -e "$VERIFY_QUERY" | while IFS=$'\t' read -r id name display_name description level is_active created_at; do
    if [ "$id" != "id" ]; then  # Skip header row
        if [ "$is_active" = "1" ]; then
            status="Active"
        else
            status="Inactive"
        fi
        
        case $level in
            3) level_text="Level 3 (High)" ;;
            2) level_text="Level 2 (Medium)" ;;
            1) level_text="Level 1 (Basic)" ;;
            *) level_text="Level $level" ;;
        esac
        
        echo -e "${WHITE}ID: $id | $display_name ($name) | $level_text | $status${NC}"
    fi
done

echo ""
echo -e "${GREEN}✓ Role verification completed!${NC}"

echo ""
echo -e "${CYAN}=============================================================================${NC}"
echo -e "${CYAN}Role seeding process completed!${NC}"
echo -e "${CYAN}=============================================================================${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo -e "${WHITE}1. Test the role endpoints: GET /api/roles${NC}"
echo -e "${WHITE}2. Create users with these roles using: POST /api/users${NC}"
echo -e "${WHITE}3. Assign role permissions using the role management system${NC}"
echo ""
