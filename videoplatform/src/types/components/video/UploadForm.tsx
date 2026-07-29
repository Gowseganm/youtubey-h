'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/shared/Button';
import { UploadCloud } from 'lucide-react';

export function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [isShort, setIsShort] = useState(false);
  const [tags, setTags] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('is_short', String(isShort));
    formData.append('tags', tags);

    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        const { videoId } = JSON.parse(xhr.responseText);
        router.push(`/watch/${videoId}`);
      } else {
        setError(JSON.parse(xhr.responseText || '{}').error ?? 'Upload failed');
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      setError('Network error during upload');
    };
    xhr.open('POST', '/api/upload');
    xhr.send(formData);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="card-surface flex flex-col items-center justify-center gap-2 py-10 cursor-pointer hover:border-teal transition-colors">
        <UploadCloud size={28} className="text-ink/40 dark:text-paper/40" />
        <span className="text-sm text-ink/60 dark:text-paper/60">
          {file ? file.name : 'Click to choose a video file (MP4, MOV, WebM)'}
        </span>
        <input type="file" accept="video/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>

      <input
        required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}
        className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal"
      />
      <textarea
        placeholder="Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
        className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal resize-none"
      />
      <input
        placeholder="Tags, comma separated" value={tags} onChange={(e) => setTags(e.target.value)}
        className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal"
      />

      <div className="flex items-center gap-4">
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal">
          {['general', 'music', 'gaming', 'education', 'sports', 'news', 'comedy', 'tech'].map((c) => (
            <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isShort} onChange={(e) => setIsShort(e.target.checked)} />
          Post as a Short
        </label>
      </div>

      {uploading && (
        <div className="w-full h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-teal transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {error && <p className="text-sm text-signal">{error}</p>}

      <Button type="submit" loading={uploading} disabled={!file || !title.trim()}>
        {uploading ? `Uploading ${progress}%` : 'Publish'}
      </Button>
    </form>
  );
}
