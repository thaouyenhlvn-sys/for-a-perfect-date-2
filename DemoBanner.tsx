import { isDemoMode } from "@/lib/env";
import { t } from "@/lib/i18n";
export default function DemoBanner() {
  if (!isDemoMode()) return null;
  return <div role="status" className="bg-rose/40 px-4 py-2 text-center text-sm">{t("demo")}</div>;
}
