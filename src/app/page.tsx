import { BAKERY_FEATURES } from "@/config/features";
import { bakeryDb } from "@/lib/db";
import { BakeryStorefront } from "@/components/BakeryStorefront";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await bakeryDb.getAll();
  const sortedCategories = [...db.categories].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  return (
    <BakeryStorefront
      initialOutlet={db.outlet}
      initialCategories={sortedCategories}
      initialProducts={db.products}
      features={BAKERY_FEATURES}
    />
  );
}
