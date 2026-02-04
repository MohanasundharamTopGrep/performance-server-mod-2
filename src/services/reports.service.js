import db from "../db/knex.js";

export async function getActivitySummaryReport(
  { page = 1, limit = 100 } = {}
) {
  const offset = (page - 1) * limit;

  const activities = await db("activities")
    .select("id", "type");

  const participants = await db("user_activities")
    .select("activity_id")
    .limit(limit)
    .offset(offset);

  return { activities, participants };
}

export async function recordDashboardView(userId, metadata = {}) {
  const [id] = await db("dashboard_views").insert({
    user_id: userId,
    viewed_at: new Date()
  });

  if (metadata && Object.keys(metadata).length) {
    await db("dashboard_view_metadata").insert({
      dashboard_view_id: id,
      user_agent: metadata.ua,
      ip_address: metadata.ip,
      raw_headers: JSON.stringify(metadata.headers),
      session_dump: JSON.stringify(metadata.session),
      debug_payload: JSON.stringify(metadata.debug)
    });
  }
}

export async function getDashboardViews(
  { userId, sinceDays = 30, limit = 100 } = {}
) {
  const since = new Date(
    Date.now() - sinceDays * 24 * 60 * 60 * 1000
  );

  return db("dashboard_views")
    .where({ user_id: userId })
    .andWhere("viewed_at", ">", since)
    .orderBy("viewed_at", "desc")
    .limit(limit);
}