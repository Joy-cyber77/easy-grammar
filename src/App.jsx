import { useState } from 'react';
import { supabase } from './lib/supabase';
import { getTopics, getTopic } from './lib/content';
import { computeTopics } from './lib/gating';
import { getProgressForStudent, saveProgress } from './lib/progress';
import IdentifyScreen from './screens/IdentifyScreen';
import HomeScreen from './screens/HomeScreen';
import LessonScreen from './screens/LessonScreen';
import QuizScreen from './screens/QuizScreen';
import ResultScreen from './screens/ResultScreen';
import TeacherDashboard from './screens/TeacherDashboard';

export default function App() {
  // 훅은 항상 최상단에서 무조건 호출 (조건부 반환은 훅 이후에)
  const isTeacher = window.location.pathname.startsWith('/teacher');
  const [student, setStudent] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [view, setView] = useState('identify');
  const [currentTopicId, setCurrentTopicId] = useState(null);
  const [lastScore, setLastScore] = useState(0);

  async function handleIdentified(s) {
    setStudent(s);
    try {
      setProgressMap(await getProgressForStudent(supabase, s.id));
    } catch {
      setProgressMap({});
    }
    setView('home');
  }

  function handleSelectTopic(id) {
    setCurrentTopicId(id);
    setView('lesson');
  }

  async function handleQuizSubmit(score) {
    setLastScore(score);
    const topic = getTopic(currentTopicId);
    try {
      const saved = await saveProgress(
        supabase, student.id, currentTopicId, score, topic.passScore, progressMap[currentTopicId] ?? {}
      );
      setProgressMap((m) => ({ ...m, [currentTopicId]: saved }));
    } catch {
      /* 저장 실패해도 결과는 보여줌 */
    }
    setView('result');
  }

  if (isTeacher) return <TeacherDashboard />;

  const topics = computeTopics(getTopics(), progressMap);
  const currentTopic = currentTopicId ? getTopic(currentTopicId) : null;

  if (view === 'identify') return <IdentifyScreen onIdentified={handleIdentified} />;
  if (view === 'home')
    return <HomeScreen topics={topics} onSelectTopic={handleSelectTopic} studentName={student?.name} />;
  if (view === 'lesson')
    return <LessonScreen topic={currentTopic} onStartQuiz={() => setView('quiz')} onBack={() => setView('home')} />;
  if (view === 'quiz')
    return <QuizScreen topic={currentTopic} onSubmit={handleQuizSubmit} onBack={() => setView('lesson')} />;
  if (view === 'result')
    return (
      <ResultScreen
        score={lastScore}
        passScore={currentTopic.passScore}
        onRetry={() => setView('quiz')}
        onHome={() => setView('home')}
      />
    );
  return null;
}
