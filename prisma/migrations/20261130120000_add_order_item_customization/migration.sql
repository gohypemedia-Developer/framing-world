-- Customer artwork files and made-to-measure (mount board / stretcher) details per order line.
ALTER TABLE "order_items" ADD COLUMN "customization" JSONB;
