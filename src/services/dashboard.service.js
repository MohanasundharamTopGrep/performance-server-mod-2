import db from "../db/knex.js";

/**
 * Fetch dashboard summary counts
 */
export async function getDashboardSummary(userId) {
  const [{ total }] = await db("user_activities")
    .where({ user_id: userId })
    .count("* as total");

  const [{ completed }] = await db("user_activities")
    .where({ user_id: userId, status: "completed" })
    .count("* as completed");

  const [{ started }] = await db("user_activities")
    .where({ user_id: userId, status: "started" })
    .count("* as started");

  return {
    total: Number(total),
    completed: Number(completed),
    started: Number(started)
  };
}

/**
 * Fetch recent activities
 */
export async function getRecentActivities(userId) {
  const logs = await db("activity_logs")
    .where({ user_id: userId })
    .orderBy("created_at", "desc")
    .limit(50);

  const results = [];

  for (const log of logs) {
    const activity = await db("activities")
      .where({ id: log.activity_id })
      .first();

    results.push({
      activityId: activity.id,
      title: activity.title,
      action: log.action,
      metadata: log.metadata,
      timestamp: log.created_at
    });
  }

  return results;
}

/**
 * Fetch activity stats grouped by type
 */
export async function getActivityStats(userId) {
  const rows = await db("user_activities as ua")
    .join("activities as a", "a.id", "ua.activity_id")
    .select("a.type", "ua.status")
    .where("ua.user_id", userId);

  const stats = {};

  for (const row of rows) {
    if (!stats[row.type]) {
      stats[row.type] = { total: 0, completed: 0 };
    }

    stats[row.type].total++;

    if (row.status === "completed") {
      stats[row.type].completed++;
    }
  }

  return stats;
}

export async function markUserActivitiesProcessed(userId) {
  const rows = await db("user_activities")
    .where({ user_id: userId });

  for (const row of rows) {
    await new Promise(res => setTimeout(res, 2));
  }

  await db.transaction(async trx => {
    await trx("user_activities")
      .where({ user_id: userId })
      .update({ status: "processed" });
  });

  return { updated: rows.length };
}