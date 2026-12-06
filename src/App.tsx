import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { AiBasicsSection } from './components/AiBasicsSection';
import { FitnessSection } from './components/FitnessSection';
import { MindTalkSection } from './components/MindTalkSection';
import { SYSTEM_META } from './data/templates';
import type { Iteration, SystemKey, TrackerData } from './types/tracker';
import {
  createAiTopic,
  createMindTalkProject,
  downloadTrackerBackup,
  loadTrackerData,
  saveTrackerData,
  validateAndNormalizeTrackerData,
} from './utils/storage';

const SECTIONS: SystemKey[] = ['mindtalk', 'fitness', 'ai_basics'];

export function App() {
  const [data, setData] = useState<TrackerData>(() => loadTrackerData());
  const [activeSection, setActiveSection] = useState<SystemKey>('mindtalk');
  const [selectedMindTalkId, setSelectedMindTalkId] = useState<string | null>(
    null
  );
  const [selectedAiTopicId, setSelectedAiTopicId] = useState<string | null>(
    null
  );
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveTrackerData(data);
  }, [data]);

  const handleSelectSection = (section: SystemKey) => {
    if (section === activeSection) {
      if (section === 'mindtalk') setSelectedMindTalkId(null);
      if (section === 'ai_basics') setSelectedAiTopicId(null);
    } else {
      setActiveSection(section);
    }
  };

  // MindTalk handlers
  const handleCreateMindTalk = (values: {
    videoId: string;
    title: string;
    description: string;
  }) => {
    const project = createMindTalkProject(values);
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      mindtalk: [...prev.mindtalk, project],
    }));
    setSelectedMindTalkId(project.id);
  };

  const handleEditMindTalk = (
    projectId: string,
    values: { videoId: string; title: string; description: string }
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      mindtalk: prev.mindtalk.map((p) =>
        p.id === projectId
          ? {
              ...p,
              videoId: values.videoId,
              title: values.title,
              description: values.description,
              updatedAt: now,
            }
          : p
      ),
    }));
  };

  const handleDeleteMindTalk = (projectId: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      mindtalk: prev.mindtalk.filter((p) => p.id !== projectId),
    }));
    if (selectedMindTalkId === projectId) {
      setSelectedMindTalkId(null);
    }
  };

  const handleUpdateMindTalkIteration = (
    projectId: string,
    updated: Iteration
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      mindtalk: prev.mindtalk.map((p) =>
        p.id === projectId
          ? {
              ...p,
              updatedAt: now,
              iterations: p.iterations.map((iter) =>
                iter.id === updated.id ? updated : iter
              ),
            }
          : p
      ),
    }));
  };

  // Fitness handler
  const handleUpdateFitnessIteration = (updated: Iteration) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      fitness: {
        updatedAt: now,
        iterations: prev.fitness.iterations.map((iter) =>
          iter.id === updated.id ? updated : iter
        ),
      },
    }));
  };

  // AI Basics handlers
  const handleCreateAiTopic = (values: {
    title: string;
    description: string;
  }) => {
    const topic = createAiTopic(values);
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      aiBasics: [...prev.aiBasics, topic],
    }));
    setSelectedAiTopicId(topic.id);
  };

  const handleEditAiTopic = (
    topicId: string,
    values: { title: string; description: string }
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      aiBasics: prev.aiBasics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              title: values.title,
              description: values.description,
              updatedAt: now,
            }
          : t
      ),
    }));
  };

  const handleDeleteAiTopic = (topicId: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      aiBasics: prev.aiBasics.filter((t) => t.id !== topicId),
    }));
    if (selectedAiTopicId === topicId) {
      setSelectedAiTopicId(null);
    }
  };

  const handleUpdateAiIteration = (topicId: string, updated: Iteration) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      updatedAt: now,
      aiBasics: prev.aiBasics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              updatedAt: now,
              iterations: t.iterations.map((iter) =>
                iter.id === updated.id ? updated : iter
              ),
            }
          : t
      ),
    }));
  };

  // Export / Import JSON
  const handleExport = () => {
    downloadTrackerBackup(data);
    setNotice({
      type: 'success',
      message: 'Tracker data exported as JSON.',
    });
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const result = validateAndNormalizeTrackerData(parsed);
      if (!result.ok) {
        setNotice({ type: 'error', message: result.error });
        return;
      }
      setData(result.data);
      setSelectedMindTalkId(null);
      setSelectedAiTopicId(null);
      setNotice({
        type: 'success',
        message: 'Tracker backup imported successfully.',
      });
    } catch {
      setNotice({
        type: 'error',
        message: 'Could not import file. Please select a valid RISE 2028 JSON backup.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
                RISE 2028
              </h1>
              <p className="text-xs text-zinc-500">Iteration Tracker</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Import JSON backup"
              />
            </div>
          </div>

          <nav
            aria-label="Systems"
            className="grid grid-cols-3 gap-1 sm:flex sm:gap-6 -mb-px"
          >
            {SECTIONS.map((key) => {
              const meta = SYSTEM_META[key];
              const isActive = activeSection === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectSection(key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-3 px-1 sm:px-0.5 text-center sm:text-left border-b-2 transition-colors ${
                    isActive
                      ? 'border-zinc-900 text-zinc-900'
                      : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:border-zinc-300'
                  }`}
                >
                  <span className="block text-[10px] font-mono text-zinc-400">
                    {meta.code}
                  </span>
                  <span className="block text-xs sm:text-sm font-medium tracking-wide">
                    {meta.name}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {notice && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm ${
              notice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="p-1 rounded hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeSection === 'mindtalk' && (
          <MindTalkSection
            projects={data.mindtalk}
            selectedProjectId={selectedMindTalkId}
            onSelectProject={setSelectedMindTalkId}
            onCreateProject={handleCreateMindTalk}
            onEditProject={handleEditMindTalk}
            onDeleteProject={handleDeleteMindTalk}
            onUpdateIteration={handleUpdateMindTalkIteration}
          />
        )}

        {activeSection === 'fitness' && (
          <FitnessSection
            iterations={data.fitness.iterations}
            onUpdateIteration={handleUpdateFitnessIteration}
          />
        )}

        {activeSection === 'ai_basics' && (
          <AiBasicsSection
            topics={data.aiBasics}
            selectedTopicId={selectedAiTopicId}
            onSelectTopic={setSelectedAiTopicId}
            onCreateTopic={handleCreateAiTopic}
            onEditTopic={handleEditAiTopic}
            onDeleteTopic={handleDeleteAiTopic}
            onUpdateIteration={handleUpdateAiIteration}
          />
        )}
      </main>
    </div>
  );
}

export default App;
