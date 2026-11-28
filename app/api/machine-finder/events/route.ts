import { NextResponse } from "next/server";

import { db } from "@/lib/db/client";
import { machineFinderEventSchema } from "@/lib/machine-finder/events";

export async function POST(request: Request) {
  try {
    const parsed = machineFinderEventSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ code: "INVALID_INPUT" }, { status: 400 });
    const event = parsed.data;
    await db.machineFinderEvent.create({
      data: {
        eventKey: event.eventKey,
        type: event.type,
        categoryKey: event.categoryKey,
        productId: event.productId,
        modelId: event.modelId,
        query: event.query,
        input: event.input,
        result: event.result,
      },
    });
    return NextResponse.json({ accepted: true }, { status: 202 });
  } catch {
    return NextResponse.json({ code: "EVENT_NOT_RECORDED" }, { status: 503 });
  }
}
