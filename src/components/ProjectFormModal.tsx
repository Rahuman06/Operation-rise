import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { WorkflowTemplate } from '../types/tracker';

interface ProjectFormModalProps {
  mode: 'create' | 'edit';
  kind: 'mindtalk' | 'ai_basics';
  templates?: WorkflowTemplate[];
  defaultVideoId?: string;
  initialVideoId?: string;
  initialTitle?: string;
  initialDescription?: string;
  initialCategory?: string;
  initialTargetDate?: string;
  onClose: () => void;
  onSubmit: (values: {
    videoId?: string;
    title: string;
    description: string;
    category: string;
    targetDate: string;
    templateId?: string;
  }) => void;
}

export function ProjectFormModal({
  mode,
  kind,
  templates = [],
  defaultVideoId = '',
  initialVideoId = '',
  initialTitle = '',
  initialDescription = '',
  initialCategory = '',
  initialTargetDate = '',
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const [videoId, setVideoId] = useState(
    mode === 'create' ? defaultVideoId : initialVideoId
  );
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [category, setCategory] = useState(
    initialCategory || (kind === 'mindtalk' ? 'Core Series' : 'Core AI')
  );
  const [targetDate, setTargetDate] = useState(initialTargetDate);
  const [templateId, setTemplateId] = useState(
    templates.find((t) => t.isDefault)?.id ?? templates[0]?.id ?? ''
  );
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (kind === 'mindtalk' && !videoId.trim()) {
      setError('Video ID is required (for example, MM002).');
      return;
    }
    if (!title.trim()) {
      setError(
        kind === 'mindtalk'
          ? 'Video title is required.'
          : 'Topic title is required.'
      );
      return;
    }

    onSubmit({
      videoId: kind === 'mindtalk' ? videoId.trim() : undefined,
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || (kind === 'mindtalk' ? 'General' : 'Core AI'),
      targetDate,
      templateId: mode === 'create' ? templateId : undefined,
    });
  };

  const heading =
    kind === 'mindtalk'
      ? mode === 'create'
        ? 'New Video Mission'
        : 'Edit Video Mission'
      : mode === 'create'
        ? 'New AI Learning Topic'
        : 'Edit AI Learning Topic';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h2 id="project-form-title" className="text-base font-semibold text-zinc-100">
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {kind === 'mindtalk' && (
              <div>
                <label
                  htmlFor="project-video-id"
                  className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
                >
                  Video ID (Auto)
                </label>
                <input
                  id="project-video-id"
                  type="text"
                  value={videoId}
                  onChange={(e) => {
                    setVideoId(e.target.value);
                    setError('');
                  }}
                  placeholder="MM002"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <div className={kind === 'ai_basics' ? 'sm:col-span-2' : ''}>
              <label
                htmlFor="project-category"
                className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Category
              </label>
              <input
                id="project-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={kind === 'mindtalk' ? 'Deep Dive / Tutorial' : 'Machine Learning / LLM'}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="project-title"
              className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
            >
              {kind === 'mindtalk' ? 'Video Title' : 'Topic Title'}
            </label>
            <input
              id="project-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder={
                kind === 'mindtalk'
                  ? 'How Attention Works in Practice'
                  : 'Large Language Models'
              }
              autoFocus
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
            >
              Description (Optional)
            </label>
            <textarea
              id="project-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope, angle, or key deliverables..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="project-target-date"
                className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Target Completion Date
              </label>
              <input
                id="project-target-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {mode === 'create' && templates.length > 0 && (
              <div>
                <label
                  htmlFor="project-template"
                  className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
                >
                  Workflow Template
                </label>
                <select
                  id="project-template"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({tpl.steps.length} steps)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-zinc-700 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-emerald-500 text-zinc-950 text-sm font-semibold hover:bg-emerald-400"
            >
              {mode === 'create' ? 'Create Mission' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
