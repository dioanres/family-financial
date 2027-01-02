-- AlterTable
ALTER TABLE "SavingsEntry" ADD COLUMN     "pricePerGram" DOUBLE PRECISION;


-- Data lama pada akun emas diberi qty default 1.
UPDATE "SavingsEntry" e
SET "amount" = 1
FROM "SavingsAccount" a
WHERE e."accountId" = a."id" AND a."kind" = 'GOLD';
