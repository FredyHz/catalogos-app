-- AlterTable
ALTER TABLE "Catalog" ADD COLUMN "orderCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "CatalogDaily" (
    "id" TEXT NOT NULL,
    "catalogId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0,
    "orders" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CatalogDaily_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CatalogDaily_day_idx" ON "CatalogDaily"("day");

-- CreateIndex
CREATE UNIQUE INDEX "CatalogDaily_catalogId_day_key" ON "CatalogDaily"("catalogId", "day");

-- AddForeignKey
ALTER TABLE "CatalogDaily" ADD CONSTRAINT "CatalogDaily_catalogId_fkey" FOREIGN KEY ("catalogId") REFERENCES "Catalog"("id") ON DELETE CASCADE ON UPDATE CASCADE;
