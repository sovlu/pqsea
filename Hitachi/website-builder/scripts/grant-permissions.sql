-- Grant additional permissions for Prisma migrations
-- Run this on your MariaDB server: mysql -u root -p < grant-permissions.sql
FLUSH PRIVILEGES;
-- Grant shadow database creation permissions
GRANT CREATE, DROP ON `prismadb\_%`.* TO 'prismauser'@'%';

-- Grant all permissions on the main database
GRANT ALL PRIVILEGES ON prismadb.* TO 'prismauser'@'%';

-- Apply changes
GRANT CREATE, ALTER, DROP, REFERENCES ON *.* TO 'prismauser'@'%';
FLUSH PRIVILEGES;

SELECT 'Permissions granted successfully!' AS Status;
SELECT 'User can now create shadow databases for migrations' AS Info;
