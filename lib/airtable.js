// lib/airtable.js
const AIRTABLE_TOKEN = process.env.AIRTABLE_TOKEN;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;

const TABLE_STAFF = "Staff";
const TABLE_TASKS = "Tasks";
const TABLE_EVENTS = "Events";
const TABLE_INTERACTIONS = "Interactions";

if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
  console.warn("⚠️ AIRTABLE_TOKEN ou AIRTABLE_BASE_ID manquants pour le dashboard");
}

const API_URL = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}`;

async function airtableGet(tableName, params = {}) {
  const url = new URL(`${API_URL}/${encodeURIComponent(tableName)}`);

  for (const key of Object.keys(params)) {
    if (params[key] !== undefined && params[key] !== null) {
      url.searchParams.append(key, params[key]);
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${AIRTABLE_TOKEN}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Airtable GET error:", res.status, await res.text());
    throw new Error(`Airtable GET failed: ${res.status}`);
  }

  return res.json();
}

async function airtableCreate(tableName, fields) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(tableName)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${AIRTABLE_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      records: [{ fields }],
    }),
  });

  if (!res.ok) {
    console.error("Airtable CREATE error:", res.status, await res.text());
    throw new Error(`Airtable CREATE failed: ${res.status}`);
  }

  const json = await res.json();
  return json.records[0];
}

// --- READERS ---

export async function getAllTasks() {
  const data = await airtableGet(TABLE_TASKS, {
    maxRecords: 200,
  });
  return data.records || [];
}

export async function getAllStaff() {
  const data = await airtableGet(TABLE_STAFF, {
    maxRecords: 200,
  });
  return data.records || [];
}

export async function getAllEvents() {
  const data = await airtableGet(TABLE_EVENTS, {
    maxRecords: 100,
  });
  return data.records || [];
}

export async function getAllInteractions() {
  const data = await airtableGet(TABLE_INTERACTIONS, {
    maxRecords: 500,
  });
  return data.records || [];
}

// --- CREATORS ---

export async function createEvent({ Name, Date, Location }) {
  return airtableCreate(TABLE_EVENTS, { Name, Date, Location });
}

export async function createStaff({ Name, Phone, Role }) {
  return airtableCreate(TABLE_STAFF, { Name, Phone, Role });
}

export async function createTask({
  Title,
  Status,
  Priority,
  Deadline,
  EventId,
  AssignedTo,
  Description,
}) {
  const fields = {
    Title,
    Status: Status || "A_FAIRE",
    Priority: Priority || "Normale",
    Deadline: Deadline || null,
  };

  if (Description) fields.Description = Description;
  if (EventId) fields.Event = [EventId]; // 🔗 linked record vers Events
  if (AssignedTo && Array.isArray(AssignedTo) && AssignedTo.length > 0) {
    fields["Assigned to"] = AssignedTo; // 🔗 linked record vers Staff
  }

  return airtableCreate(TABLE_TASKS, fields);
}
