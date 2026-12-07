import { getStore } from "@netlify/blobs";

const STORE_NAME = "madrasa-student-profiles";

const PUBLIC_FIELDS = [
  "publicId",
  "idNumber",
  "personType",
  "name",
  "father",
  "department",
  "roll",
  "year",
  "teacherRole",
  "teacherJoin",
  "phone",
  "photo",
  "schoolName"
];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400"
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders,
      ...extraHeaders
    }
  });
}

function isAuthorized(request) {
  const expected = (typeof Netlify !== "undefined" && Netlify.env && Netlify.env.get)
    ? Netlify.env.get("STUDENT_ADMIN_TOKEN")
    : (process.env.STUDENT_ADMIN_TOKEN || "");

  const supplied = request.headers.get("authorization") || "";
  if (!expected || !supplied.startsWith("Bearer ")) return false;

  const actual = supplied.slice(7);
  // timing-safe style length check first
  if (actual.length !== expected.length) return false;
  return actual === expected;
}

function cleanProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;

  const result = {};
  for (const field of PUBLIC_FIELDS) {
    const value = input[field];
    if (typeof value === "string") {
      result[field] = value.slice(0, field === "photo" ? 5_000_000 : 1000);
    }
  }

  if (!result.publicId || !/^[a-zA-Z0-9_-]{12,100}$/.test(result.publicId)) return null;
  if (!result.name || !result.idNumber) return null;
  if (!["student", "teacher"].includes(result.personType)) return null;

  if (result.photo && !/^data:image\/(jpeg|png|webp);base64,/i.test(result.photo)) {
    return null;
  }

  return result;
}

export default async (request) => {
  // Preflight
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  let store;
  try {
    store = getStore(STORE_NAME);
  } catch (err) {
    console.error("Blob store init failed:", err);
    return json({ error: "Storage unavailable" }, 503);
  }

  // ---------- Public GET (QR scan) ----------
  if (request.method === "GET") {
    const id = new URL(request.url).searchParams.get("id") || "";
    if (!/^[a-zA-Z0-9_-]{12,100}$/.test(id)) {
      return json({ error: "Invalid ID" }, 400);
    }

    try {
      const profile = await store.get(id, { type: "json" });
      if (!profile) return json({ error: "Not found" }, 404);

      const safe = {};
      for (const field of PUBLIC_FIELDS) {
        if (typeof profile[field] === "string") safe[field] = profile[field];
      }
      return json(safe);
    } catch (err) {
      console.error("GET failed:", err);
      return json({ error: "Server error" }, 500);
    }
  }

  if (!["POST", "DELETE"].includes(request.method)) {
    return json({ error: "Method not allowed" }, 405);
  }

  if (!isAuthorized(request)) {
    return json({ error: "Unauthorized" }, 401);
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 7_000_000) return json({ error: "Request too large" }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  // ---------- POST (upsert profile) ----------
  if (request.method === "POST") {
    const profile = cleanProfile(body);
    if (!profile) return json({ error: "Invalid profile data" }, 400);

    try {
      await store.setJSON(profile.publicId, profile);
      return json({ ok: true, publicId: profile.publicId });
    } catch (err) {
      console.error("POST failed:", err);
      return json({ error: "Save failed" }, 500);
    }
  }

  // ---------- DELETE ----------
  try {
    if (body?.deleteAll === true) {
      let cursor;
      do {
        const page = await store.list({ cursor, limit: 1000 });
        for (const item of page.blobs || []) {
          await store.delete(item.key);
        }
        cursor = page.cursor;
      } while (cursor);
      return json({ ok: true, deletedAll: true });
    }

    const publicId = typeof body?.publicId === "string" ? body.publicId : "";
    if (!/^[a-zA-Z0-9_-]{12,100}$/.test(publicId)) {
      return json({ error: "Invalid ID" }, 400);
    }

    await store.delete(publicId);
    return json({ ok: true, deleted: true });
  } catch (err) {
    console.error("DELETE failed:", err);
    return json({ error: "Delete failed" }, 500);
  }
};
