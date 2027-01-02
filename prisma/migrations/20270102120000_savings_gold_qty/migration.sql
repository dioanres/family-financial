-- AlterTable
ALTER TABLE "SavingsEntry" DROP COLUMN "pricePerGram",
ADD COLUMN     "gramPerUnit" DOUBLE PRECISION,
ADD COLUMN     "qty" INTEGER;


-- Data emas lama: satu unit dengan qty 1, gram per unit mengikuti amount yang sudah ada.
UPDATE "SavingsEntry" e
SET "qty" = 1, "gramPerUnit" = e."amount"
FROM "SavingsAccount" a
WHERE e."accountId" = a."id" AND a."kind" = 'GOLD';
