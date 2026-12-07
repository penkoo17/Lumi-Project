import { useState } from 'react';
import type { View } from './app/navigation';
import { getErrorMessage } from './lib/gemini';
import { LearningProvider } from './state/LearningProvider';
import { useLearning } from './state/learning-context';
import { ToastProvider } from './components/toast/ToastProvider';
import { useToast } from './components/toast/toast-context';
import { AppShell } from './components/layout/AppShell';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { HomePage } from './features/home/HomePage';
import { WritePage } from './features/write/WritePage';
import { HistoryPage } from './features/history/HistoryPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { SessionPage } from './features/session/SessionPage';
import { SessionLoading } from './features/session/SessionLoading';
import { VoicePage } from './features/voice/VoicePage';

function Workspace() {
  const { profile, sessions, createSession } = useLearning();
  const toast = useToast();
  const [view, setView] = useState<View>({ name: 'home' });
  const [draft, setDraft] = useState('');

  if (!profile) return <OnboardingPage />;

  const openSession = (sessionId: string) => setView({ name: 'session', sessionId });
  const openProfile = () => setView({ name: 'profile' });

  const startTopic = async (input: string, startInQuiz = false) => {
    if (view.name === 'creating') return;
    const returnView: View = view.name === 'voice' ? { name: 'voice' } : { name: 'write' };
    setView({ name: 'creating', input });
    try {
      const session = await createSession(input);
      setDraft('');
      setView((current) =>
        current.name === 'creating'
          ? { name: 'session', sessionId: session.id, startInQuiz }
          : current,
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
      setDraft(input);
      setView((current) => (current.name === 'creating' ? returnView : current));
    }
  };

  const renderView = () => {
    switch (view.name) {
      case 'creating':
        return (
          <SessionLoading
            input={view.input}
            onCancel={() => {
              setDraft(view.input);
              setView({ name: 'write' });
            }}
          />
        );
      case 'write':
        return (
          <WritePage
            draft={draft}
            onStartTopic={(topic) => void startTopic(topic)}
            onOpenSession={openSession}
            onOpenProfile={openProfile}
          />
        );
      case 'voice':
        return <VoicePage onOpenProfile={openProfile} />;
      case 'history':
        return <HistoryPage onOpenSession={openSession} onOpenProfile={openProfile} />;
      case 'profile':
        return <ProfilePage />;
      case 'session': {
        const session = sessions.find((item) => item.id === view.sessionId);
        if (session) {
          return (
            <SessionPage
              key={session.id}
              session={session}
              startInQuiz={view.startInQuiz}
              onStartTopic={(topic) => void startTopic(topic)}
              onExit={() => setView({ name: 'home' })}
            />
          );
        }
        break;
      }
      case 'home':
        break;
    }

    return (
      <HomePage
        onStartTopic={(topic) => void startTopic(topic)}
        onOpenSession={openSession}
        onViewHistory={() => setView({ name: 'history' })}
        onOpenProfile={openProfile}
        onGoWrite={() => setView({ name: 'write' })}
        onGoVoice={() => setView({ name: 'voice' })}
      />
    );
  };

  const viewKey =
    view.name === 'session'
      ? `session-${view.sessionId}`
      : view.name === 'creating'
        ? 'creating'
        : view.name;

  return (
    <AppShell view={view} onNavigate={setView}>
      <div key={viewKey} className="animate-page-enter h-full">
        {renderView()}
      </div>
    </AppShell>
  );
}

export function App() {
  return (
    <ToastProvider>
      <LearningProvider>
        <Workspace />
      </LearningProvider>
    </ToastProvider>
  );
}
