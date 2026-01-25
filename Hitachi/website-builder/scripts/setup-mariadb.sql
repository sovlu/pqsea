-- MariaDB/MySQL Setup Script for Website Builder
-- Run this script as root user: mysql -u root -p < setup-mariadb.sql
--  DROP USER IF EXISTS 'prismauser'@'209.58.136.2'; DROP USER IF EXISTS 'prismauser'@'%';
-- Create the database
CREATE DATABASE IF NOT EXISTS prismadb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create the user (change 'your_secure_password' to your desired password)
CREATE USER IF NOT EXISTS 'prismauser'@'%' IDENTIFIED BY 'uZ-z10t87';

-- Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON prismadb.* TO 'prismauser'@'%';

-- Note: User is created with '%' to allow connections from any host
-- If you want to restrict to specific IP, change '%' to '10.244.0.1' or your IP

-- Apply the changes
FLUSH PRIVILEGES;

-- Show the database
SHOW DATABASES LIKE 'prismadb';

-- Show the user
SELECT User, Host FROM mysql.user WHERE User = 'prismauser';

-- Success message
SELECT 'Database and user created successfully!' AS Status;
SELECT 'Database: prismadb' AS Info;
SELECT 'User: prismauser' AS Info;
SELECT 'Password: uZ-z10t87' AS Info;
SELECT '' AS Info;
SELECT 'Your DATABASE_URL will be:' AS Info;
SELECT 'mysql://prismauser:uZ-z10t87@209.58.136.2:30306/prismadb' AS DatabaseURL;
