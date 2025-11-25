// app/api/tasks/route.js
import { NextResponse } from "next/server";
import { createTask } from "../../../lib/airtable";

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      Title,
      Description,
      Priority,
      Deadline,
      EventId,
      StaffId,
    } = body;

    if (!Title) {
      return NextResponse.json(
        { error: "Title requis" },
        { status: 400 }
      );
    }

    const AssignedTo = StaffId ? [StaffId] : [];

    const created = await createTask({
      Title,
      Status: "A_FAIRE",
      Priority: Priority || "Normale",
      Deadline: Deadline || null,
      EventId: EventId || null,
      AssignedTo,
      Description: Description || null,
    });

    return NextResponse.json({ record: created }, { status: 201 });
  } catch (e) {
    console.error("Error POST /api/tasks:", e);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
