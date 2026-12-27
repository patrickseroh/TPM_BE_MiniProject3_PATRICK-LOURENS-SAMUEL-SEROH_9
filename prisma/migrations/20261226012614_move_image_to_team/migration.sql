/*
  Warnings:

  - You are about to drop the column `image` on the `space` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `space` DROP COLUMN `image`;

-- AlterTable
ALTER TABLE `team` ADD COLUMN `image` VARCHAR(255) NULL;
