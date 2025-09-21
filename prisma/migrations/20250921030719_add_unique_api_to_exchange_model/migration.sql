/*
  Warnings:

  - A unique constraint covering the columns `[userId,exchangeId,apiKey]` on the table `Exchange` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Exchange_userId_exchangeId_key";

-- CreateIndex
CREATE UNIQUE INDEX "Exchange_userId_exchangeId_apiKey_key" ON "public"."Exchange"("userId", "exchangeId", "apiKey");
