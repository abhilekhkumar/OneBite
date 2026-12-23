import { BAKERY_FEATURES } from "@/config/features";
import { bakeryDb } from "@/lib/db";
import { OutletManager } from "@/components/OutletManager";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const db = await bakeryDb.getAll();
  const sortedCategories = [...db.categories].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  return (
    <OutletManager
      schemaVersion={db.schemaVersion}
      features={BAKERY_FEATURES}
      outlet={db.outlet}
      categories={sortedCategories}
      initialProducts={db.products}
      initialOrders={db.orders}
      initialInquiries={db.customInquiries}
    />
  );
}
