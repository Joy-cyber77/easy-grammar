export function computeTopics(topics, progressMap) {
  return topics.map((topic, i) => {
    const completed = Boolean(progressMap[topic.id]?.completed);
    const prevCompleted = i === 0 || Boolean(progressMap[topics[i - 1].id]?.completed);
    let status = 'locked';
    if (completed) status = 'completed';
    else if (prevCompleted) status = 'unlocked';
    return { id: topic.id, title: topic.title, status };
  });
}
