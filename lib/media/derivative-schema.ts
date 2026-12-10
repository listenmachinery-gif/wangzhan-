import type { PrismaClient } from "@prisma/client";

export function isMissingMediaDerivativeTable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? String(error.code) : "";
  const message = "message" in error ? String(error.message) : "";
  return code === "P2021"
    || code === "42P01"
    || (message.includes("MediaDerivative") && /does not exist|not exist/i.test(message));
}

export async function mediaDerivativeSchemaAvailable(database: Pick<PrismaClient, "mediaDerivative">) {
  try {
    await database.mediaDerivative.count();
    return true;
  } catch (error) {
    if (isMissingMediaDerivativeTable(error)) return false;
    throw error;
  }
}
