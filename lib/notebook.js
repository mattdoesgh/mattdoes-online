// lib/notebook.js — pure notebook projection over Intake's Thought records.

/**
 * Group Thoughts into their source daily notes while preserving the input
 * order of both days and thoughts. Intake returns Thoughts newest-first, so
 * passing `model.thoughts` produces newest-first notebook days without any
 * presentation module needing to know about timestamps or vault paths.
 *
 * The returned day objects expose the grouping key, their Thoughts, and
 * canonical Topic annotations derived from public tags. `sourceRel` remains
 * on each Thought as provenance for callers that need it, but is not copy.
 *
 * @param {Array<{ sourceDate: string }>} thoughts Intake Thought records
 * @returns {Array<{ date: string, thoughts: object[], topics: object[] }>}
 */
export function projectNotebookDays(thoughts) {
  const days = [];
  const byDate = new Map();

  for (const thought of thoughts) {
    let day = byDate.get(thought.sourceDate);
    if (!day) {
      day = { date: thought.sourceDate, thoughts: [], topics: [] };
      byDate.set(thought.sourceDate, day);
      days.push(day);
    }
    day.thoughts.push(thought);
  }

  for (const day of days) {
    const topics = new Map();
    for (const thought of day.thoughts) {
      for (const tag of thought.tags || []) {
        const key = tag.trim().toLowerCase();
        if (!key) continue;
        const current = topics.get(key);
        topics.set(key, {
          label: current?.label || tag,
          count: (current?.count || 0) + 1,
          path: current?.path || thought.tagPaths?.[key],
        });
      }
    }
    day.topics = [...topics.values()].filter(topic => topic.path);
  }

  return days;
}
