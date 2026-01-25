#!/bin/bash

# Run this script ON the MariaDB server at 209.58.136.2

echo "Applying Prisma migrations to MariaDB..."
echo ""

# Export the DATABASE_URL (using localhost since we're on the server)
export DATABASE_URL="mysql://prismauser:uZ-z10t87@localhost:30306/prismadb"

# Run migrations
npx prisma migrate deploy

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Migrations applied successfully!"
else
    echo ""
    echo "❌ Migration failed!"
    exit 1
fi
