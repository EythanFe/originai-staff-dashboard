// app/api/events/route.js
import { NextResponse } from "next/server";
import { createEvent } from "../../../lib/airtable";

export async function POST(req) {
  try {
    const body = await req.json();
    const { Name, Date, Location } = body;

    if (!Name) {
      return NextResponse.json({ error: "Name requis" }, { status: 400 });
    }

    const rec = await createEvent({ Name, Date, Location });
    return NextResponse.json({ record: rec }, { status: 201 });
  } catch (e) {
    console.error("Error POST /api/events:", e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
