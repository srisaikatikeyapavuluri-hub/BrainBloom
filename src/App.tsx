import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AlertCircle, Loader2 } from 'lucide-react';
import { BrainBloomLogo } from './components/BrainBloomLogo';
import { CompleteProfileView } from './components/CompleteProfileView';
import { CurriculumView } from './components/CurriculumView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearningProgressView } from './components/LearningProgressView';
import { PracticeTestsView } from './components/PracticeTestsView';
import { PyqView } from './components/PyqView';
import { RegisterView, type RegistrationPreset } from './components/RegisterView';
import { ResourceHubView } from './components/ResourceHubView';
import { SignInView } from './components/SignInView';
import { SolvedProblemsView } from './components/SolvedProblemsView';
import { TopBar } from './components/TopBar';
import { auth, FIREBASE_FIRESTORE_UPGRADE_URL } from './lib/firebase';
import { fetchStudentProfile } from './services/studentService';
import type { AppRoute, InstitutionType, StudentProfile } from './types/student';
import { mapFirestoreErrorMessage } from './utils/validation';

function getInitialRoute(): AppRoute {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  if (mode === 'pyq') return 'pyq';
  if (mode === 'progress') return 'progress';
  if (mode === 'solved') return 'solved';
  if (mode === 'tests') return 'tests';
  if (mode === 'resources') return 'resources';
  if (mode === 'register' || params.get('autostart') === '1') return 'register';
  if (mode === 'curriculum') return 'curriculum';
  return 'signin';
}

function getInitialResourceTab(): 'smart' | 'videos' | 'materials' {
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'videos' || tab === 'materials') return tab;
  return 'smart';
}

function StudentPortalApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState<{
    message: string;
    actionUrl?: string;
    actionLabel?: string;
  } | null>(null);
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [curriculumTrack, setCurriculumTrack] = useState<InstitutionType>('school');
  const [resourcesSubjectId, setResourcesSubjectId] = useState<string | null>(null);
  const [preset, setPreset] = useState<RegistrationPreset | null>(null);

  const loadUserProfile = async (nextUser: User) => {
    setProfileLoading(true);
    setProfileLoadError(null);
    try {
      const fetched = await fetchStudentProfile(nextUser.uid);
      setProfile(fetched);
      if (fetched) {
        setRoute((prev) =>
          prev === 'curriculum' ||
          prev === 'resources' ||
          prev === 'tests' ||
          prev === 'solved' ||
          prev === 'progress' ||
          prev === 'pyq'
            ? prev
            : 'dashboard'
        );
      } else {
        setRoute('complete-profile');
      }
    } catch (error) {
      setProfile(null);
      const mapped = mapFirestoreErrorMessage(error, FIREBASE_FIRESTORE_UPGRADE_URL);
      setProfileLoadError({
        message: mapped.message,
        actionUrl: mapped.actionUrl,
        actionLabel: mapped.actionLabel,
      });
    } finally {
      setProfileLoading(false);
      setAuthReady(true);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setProfileLoadError(null);
        setProfileLoading(false);
        setAuthReady(true);
        setRoute((prev) =>
          prev === 'dashboard' || prev === 'complete-profile' ? 'signin' : prev
        );
        return;
      }

      await loadUserProfile(nextUser);
    });

    return unsubscribe;
  }, []);

  const handleNavigate = (next: AppRoute) => {
    if (next === 'dashboard' && !user) {
      setRoute('signin');
      return;
    }
    if (next === 'dashboard' && user && !profile) {
      setRoute('complete-profile');
      return;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCurriculumTrack = (track: InstitutionType) => {
    setCurriculumTrack(track);
    setRoute('curriculum');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenResources = (subjectId?: string) => {
    setResourcesSubjectId(subjectId || null);
    setRoute('resources');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProfile(null);
    setProfileLoadError(null);
    setUser(null);
    setRoute('signin');
  };

  const handleStartWithPreset = (nextPreset: RegistrationPreset) => {
    setPreset(nextPreset);
    setRoute('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegistered = (savedProfile: StudentProfile) => {
    setProfile(savedProfile);
    setProfileLoadError(null);
    setPreset(null);
    setRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthComplete = () => {
    // onAuthStateChanged handles profile lookup and redirecting to dashboard / complete-profile
  };

  const showLoadingScreen = !authReady || profileLoading;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F5FF] text-[#1E293B]">
      <TopBar
        route={route}
        curriculumTrack={curriculumTrack}
        isAuthenticated={Boolean(user)}
        onNavigate={handleNavigate}
        onOpenCurriculumTrack={handleOpenCurriculumTrack}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {showLoadingScreen ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6">
            <Loader2 className="h-7 w-7 animate-spin text-[#7955C7]" aria-hidden="true" />
            <p className="text-sm font-medium text-[#1E293B]/75">Loading student portal...</p>
          </div>
        ) : profileLoadError && user ? (
          <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4 py-12">
            <div className="w-full rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card sm:p-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <div>
                  <h1 className="text-lg font-bold text-[#183B73]">Could not load your profile</h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {profileLoadError.message}
                  </p>
                  {profileLoadError.actionUrl && profileLoadError.actionLabel && (
                    <a
                      href={profileLoadError.actionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-xs font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
                    >
                      {profileLoadError.actionLabel}
                    </a>
                  )}
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void loadUserProfile(user)}
                  className="min-h-[42px] rounded-lg bg-[#3159C9] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#183B73]"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        ) : route === 'pyq' ? (
          <PyqView
            profile={profile}
            onGoToDashboard={() => handleNavigate('dashboard')}
            onGoToRegister={() => handleNavigate('register')}
          />
        ) : route === 'progress' ? (
          <LearningProgressView
            user={user}
            profile={profile}
            onGoToDashboard={() => handleNavigate('dashboard')}
            onGoToRegister={() => handleNavigate('register')}
            onRevisitResources={handleOpenResources}
            onRevisitTests={() => handleNavigate('tests')}
            onRevisitSolved={() => handleNavigate('solved')}
          />
        ) : route === 'solved' ? (
          <SolvedProblemsView
            user={user}
            profile={profile}
            onGoToDashboard={() => handleNavigate('dashboard')}
            onGoToRegister={() => handleNavigate('register')}
          />
        ) : route === 'tests' ? (
          <PracticeTestsView
            user={user}
            profile={profile}
            onGoToDashboard={() => handleNavigate('dashboard')}
            onGoToRegister={() => handleNavigate('register')}
          />
        ) : route === 'resources' ? (
          <ResourceHubView
            profile={profile}
            initialTab={getInitialResourceTab()}
            initialSubjectId={resourcesSubjectId}
            onGoToDashboard={() => handleNavigate('dashboard')}
            onGoToRegister={() => handleNavigate('register')}
          />
        ) : route === 'curriculum' ? (
          <CurriculumView
            track={curriculumTrack}
            onTrackChange={setCurriculumTrack}
            isAuthenticated={Boolean(user && profile)}
            onStartWithPreset={handleStartWithPreset}
            onBackToDashboard={() => handleNavigate('dashboard')}
          />
        ) : route === 'dashboard' && user && profile ? (
          <DashboardView
            user={user}
            profile={profile}
            onProfileUpdated={setProfile}
            onOpenResources={handleOpenResources}
            onOpenTests={() => handleNavigate('tests')}
            onOpenSolved={() => handleNavigate('solved')}
            onOpenProgress={() => handleNavigate('progress')}
            onOpenPyq={() => handleNavigate('pyq')}
          />
        ) : route === 'complete-profile' && user ? (
          <CompleteProfileView
            user={user}
            onSaved={(saved) => {
              setProfile(saved);
              setRoute('dashboard');
            }}
          />
        ) : route === 'register' ? (
          <RegisterView
            preset={preset}
            onGoToSignIn={() => handleNavigate('signin')}
            onRegistered={handleRegistered}
            onGoogleAuthComplete={handleAuthComplete}
          />
        ) : (
          <SignInView
            onGoToRegister={() => handleNavigate('register')}
            onAuthComplete={handleAuthComplete}
          />
        )}
      </main>

      <footer className="border-t border-[#DCE1F7] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col gap-1.5 shrink-0">
            <BrainBloomLogo size="sm" showTagline />
            <span className="text-[11px] text-slate-500">Student Portal for Classes 6–12</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => handleNavigate('pyq')}
              className="hover:text-[#3159C9] hover:underline underline-offset-2"
            >
              PYQ Papers
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              className="hover:text-[#3159C9] hover:underline underline-offset-2"
            >
              Learning Progress
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('solved')}
              className="hover:text-[#3159C9] hover:underline underline-offset-2"
            >
              Solved Problems
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('tests')}
              className="hover:text-[#3159C9] hover:underline underline-offset-2"
            >
              Practice Tests
            </button>
            <button
              type="button"
              onClick={() => handleOpenResources()}
              className="hover:text-[#3159C9] hover:underline underline-offset-2"
            >
              Web Resources
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('curriculum')}
              className="hover:text-[#3159C9] hover:underline underline-offset-2"
            >
              Curriculum Guide
            </button>
            {!user && (
              <>
                <button
                  type="button"
                  onClick={() => handleNavigate('signin')}
                  className="hover:text-[#3159C9] hover:underline underline-offset-2"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('register')}
                  className="font-semibold text-[#5E3FA6] hover:text-[#183B73] hover:underline underline-offset-2"
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudentPortalApp />
    </ErrorBoundary>
  );
}
