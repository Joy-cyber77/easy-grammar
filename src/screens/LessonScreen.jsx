function Block({ block }) {
  switch (block.type) {
    case 'text': return <p className="leading-relaxed">{block.text}</p>;
    case 'example':
      return (
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="font-medium">{block.en}</p>
          <p className="text-sm text-gray-500">{block.ko}</p>
        </div>
      );
    case 'tip': return <p className="rounded-lg bg-yellow-50 p-3 text-sm">💡 {block.text}</p>;
    case 'video':
      return block.url ? (
        <a href={block.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">▶ 영상 보기</a>
      ) : null;
    default: return null;
  }
}

export default function LessonScreen({ topic, onStartQuiz, onBack }) {
  return (
    <div className="mx-auto max-w-md space-y-4 p-6">
      <button type="button" onClick={onBack} className="text-sm text-gray-500">← 주제 목록</button>
      <h1 className="text-2xl font-bold">{topic.title}</h1>
      <div className="space-y-3">
        {topic.lesson.map((block, i) => <Block key={i} block={block} />)}
      </div>
      <button type="button" onClick={onStartQuiz}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">
        문제 풀기
      </button>
    </div>
  );
}
