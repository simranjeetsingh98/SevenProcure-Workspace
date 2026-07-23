'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { useComments, usePostComment, useDeleteComment } from '@/hooks/useComments';
import { useAuth } from '@/hooks/useAuth';

export function CommentsTab({ projectId }: { projectId: string }) {
  const { data: comments } = useComments(projectId);
  const postComment = usePostComment(projectId);
  const deleteComment = useDeleteComment(projectId);
  const { user } = useAuth();
  const [draft, setDraft] = useState('');

  function submit() {
    if (!draft.trim()) return;
    postComment.mutate(draft, { onSuccess: () => setDraft('') });
  }

  function handleDelete(commentId: string) {
    if (window.confirm('Delete this comment?')) deleteComment.mutate(commentId);
  }

  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl p-6 flex flex-col gap-[18px]">
      {comments.map((c) => (
        <div key={c.id} className="flex gap-3 group">
          <Avatar initials={c.initials} color={c.color} size={32} />
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-[13px] text-ink">{c.author}</span>
              <span className="text-[11px] text-faint">{c.time}</span>
              <span
                onClick={() => handleDelete(c.id)}
                className="ml-auto text-faint hover:text-danger cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete comment"
              >
                <Icon name="delete" size={15} />
              </span>
            </div>
            <p className="font-prose text-[15px] leading-relaxed text-ink mt-1">{c.text}</p>
          </div>
        </div>
      ))}
      {comments.length === 0 && <div className="text-sm text-muted">No comments yet.</div>}
      <div className="flex gap-3 border-t border-ink/[.08] pt-[18px]">
        <Avatar initials={user?.initials ?? '—'} color={user?.color ?? '#8A94A2'} size={32} />
        <div className="flex-1 flex flex-col gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a comment · use @ to mention"
            className="border border-ink/[.14] rounded-lg px-3 py-2.5 text-[13.5px] text-ink min-h-16 resize-y"
          />
          <div className="flex justify-between items-center">
            <div className="flex gap-2.5 text-muted">
              <Icon name="attach_file" size={18} className="cursor-pointer" />
              <Icon name="mood" size={18} className="cursor-pointer" />
            </div>
            <button onClick={submit} disabled={postComment.isPending} className="h-8 px-4 rounded-md border-none bg-brand text-white font-semibold text-[12.5px] disabled:opacity-60">
              {postComment.isPending ? 'Posting…' : 'Post'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
