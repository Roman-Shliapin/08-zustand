import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query';

import { fetchNotes } from '@/lib/api';
import type { NoteTag } from '@/types/note';

import NotesClient from './Notes.client';

interface FilteredNotesPageProps {
  params: Promise<{
    slug: string[];
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function parseSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function FilteredNotesPage({ params, searchParams }: FilteredNotesPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = (await searchParams) ?? {};

  const rawPage = parseSearchParam(resolvedSearchParams.page);
  const page = Math.max(1, Number(rawPage ?? 1) || 1);

  const search = parseSearchParam(resolvedSearchParams.search) ?? '';

  const tagSegment = resolvedParams.slug?.[0];
  const tag: NoteTag | undefined = tagSegment === 'all' ? undefined : (tagSegment as NoteTag);

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['notes', tag, search, page],
    queryFn: () =>
      fetchNotes({
        tag,
        search: search || undefined,
        page,
        perPage: 12,
      }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient initialPage={page} initialSearch={search} tag={tag} />
    </HydrationBoundary>
  );
}


