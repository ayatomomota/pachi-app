-- AlterTable
ALTER TABLE "User" ALTER COLUMN "permissions" SET DEFAULT ARRAY['MACHINE_CREATE', 'STORE_CREATE']::"Permission"[];

