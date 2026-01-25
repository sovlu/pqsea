#!/bin/bash

# MariaDB Setup Script for Website Builder
# This script creates the database and user interactively

echo "================================================"
echo "  Website Builder - MariaDB Setup"
echo "================================================"
echo ""

# Get database details from user
read -p "Enter database name [prismadb]: " DB_NAME
DB_NAME=${DB_NAME:-prismadb}

read -p "Enter database user [prismauser]: " DB_USER
DB_USER=${DB_USER:-prismauser}

read -sp "Enter password for $DB_USER: " DB_PASSWORD
echo ""

read -p "Enter MariaDB host [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Enter MariaDB port [3306]: " DB_PORT
DB_PORT=${DB_PORT:-3306}

echo ""
echo "================================================"
echo "  Configuration Summary"
echo "================================================"
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo "Host: $DB_HOST"
echo "Port: $DB_PORT"
echo "================================================"
echo ""

read -p "Continue with this configuration? (y/n): " CONFIRM
if [[ $CONFIRM != "y" && $CONFIRM != "Y" ]]; then
    echo "Setup cancelled."
    exit 1
fi

echo ""
echo "Creating database and user..."
echo ""

# Create SQL commands
SQL_COMMANDS="
CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON \`$DB_NAME\`.* TO '$DB_USER'@'localhost';
FLUSH PRIVILEGES;
"

# Execute SQL commands
echo "$SQL_COMMANDS" | mysql -u root -p

if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "  ✅ Setup completed successfully!"
    echo "================================================"
    echo ""
    echo "Your DATABASE_URL is:"
    echo ""
    echo "mysql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"
    echo ""
    echo "================================================"
    echo "  Next Steps:"
    echo "================================================"
    echo "1. Copy the DATABASE_URL above"
    echo "2. Update your .env file:"
    echo "   DATABASE_URL=\"mysql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME\""
    echo ""
    echo "3. Update prisma/schema.prisma:"
    echo "   Change provider from 'sqlite' to 'mysql'"
    echo ""
    echo "4. Run migrations:"
    echo "   npm run db:generate"
    echo "   npm run db:migrate"
    echo ""
else
    echo ""
    echo "❌ Setup failed. Please check your MariaDB root password and try again."
    exit 1
fi
