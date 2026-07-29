import { UploadForm } from '@/components/video/UploadForm';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Upload' };

export default function UploadPage() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="font-display text-xl font-semibold mb-6">Upload video</h1>
      <UploadForm />
    </div>
  );
}
