-- CreateEnum
CREATE TYPE "Permission" AS ENUM ('MACHINE_CREATE', 'MACHINE_EDIT', 'STORE_CREATE', 'STORE_EDIT');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "permissions" "Permission"[] DEFAULT ARRAY[]::"Permission"[];
