import "server-only";
import { redirect } from "next/navigation";
import { adminUrl } from "../events/model";
import { adminMode } from "./mode";
import { AdminError, requireAdmin } from "./access";
export async function requireAdminPage(locale: string) {
  try { return await requireAdmin(); }
  catch (error) {
    if (error instanceof AdminError || adminMode() === "unconfigured") redirect(adminUrl(locale, "/login"));
    throw error;
  }
}
