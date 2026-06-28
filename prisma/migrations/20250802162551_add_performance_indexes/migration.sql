-- CreateIndex
CREATE INDEX IF NOT EXISTS "CartItem_userId_productId_idx" ON "public"."CartItem"("userId", "productId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CartItem_createdAt_idx" ON "public"."CartItem"("createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Product_name_idx" ON "public"."Product"("name");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Product_category_status_idx" ON "public"."Product"("category", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Product_price_status_idx" ON "public"."Product"("price", "status");
