'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const categories = ['all', 'general', 'music', 'gaming', 'education', 'sports', 'news', 'comedy', 'tech'];

export function SearchFilters() {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    next.set(key, value);
    router.push(`/search?${next.toString()}`);
  }

  const selectClass = 'border border-border-light dark:border-border rounded-full bg-transparent px-3 py-1.5 text-xs focus:outline-none focus:border-teal';

  return (
    <div className="flex flex-wrap gap-2 mb-2">
      <select className={selectClass} value={params.get('category') ?? 'all'} onChange={(e) => update('category', e.target.value)}>
        {categories.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
      </select>
      <select className={selectClass} value={params.get('duration') ?? 'any'} onChange={(e) => update('duration', e.target.value)}>
        <option value="any">Any length</option>
        <option value="short">Under 4 minutes</option>
        <option value="long">Over 20 minutes</option>
      </select>
      <select className={selectClass} value={params.get('sort') ?? 'relevance'} onChange={(e) => update('sort', e.target.value)}>
        <option value="relevance">Relevance</option>
        <option value="date">Upload date</option>
        <option value="views">View count</option>
      </select>
    </div>
  );
}
