import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

interface ProjectFormModalProps {
  mode: 'create' | 'edit';
  kind: 'mindtalk' | 'ai_basics';
  initialVideoId?: string;
  initialTitle?: string;
  initialDescription?: string;
  onClose: () => void;
  onSubmit: (values: {
    videoId?: string;
    title: string;
    description: string;
  }) => void;
}

export function ProjectFormModal({
  mode,
  kind,
  initialVideoId = '',
  initialTitle = '',
  initialDescription = '',
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const [videoId, setVideoId] = useState(initialVideoId);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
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
    });
  };

  const heading =
    kind === 'mindtalk'
      ? mode === 'create'
        ? 'New Video Project'
        : 'Edit Video Project'
      : mode === 'create'
        ? 'New AI Learning Topic'
        : 'Edit AI Learning Topic';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-zinc-200 rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <h2 id="project-form-title" className="text-base font-semibold text-zinc-900">
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {kind === 'mindtalk' && (
            <div>
              <label
                htmlFor="project-video-id"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                Video ID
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
                autoFocus
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="project-title"
              className="block text-xs font-medium uppercase tracking-wider text-zinc-600 mb-1.5"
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
                  : 'Supervised Learning'
              }
              autoFocus={kind === 'ai_basics'}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="block text-xs font-medium uppercase tracking-wider text-zinc-600 mb-1.5"
            >
              Description (Optional)
            </label>
            <textarea
              id="project-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                kind === 'mindtalk'
                  ? 'Short topic description or angle...'
                  : 'Scope or key concepts covered in this topic...'
              }
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
            >
              {mode === 'create' ? 'Create' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
