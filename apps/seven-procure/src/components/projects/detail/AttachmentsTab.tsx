'use client';

import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useAttachments, useUploadAttachments, useRemoveAttachment, attachmentDownloadUrl } from '@/hooks/useAttachments';

export function AttachmentsTab({ projectId }: { projectId: string }) {
  const { data: files } = useAttachments(projectId);
  const upload = useUploadAttachments(projectId);
  const removeAttachment = useRemoveAttachment(projectId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    upload.mutate(Array.from(fileList));
  }

  return (
    <div className="flex flex-col gap-4">
      <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        className="border-[1.5px] border-dashed rounded-2xl p-7 flex flex-col items-center gap-2 text-muted cursor-pointer transition-colors"
        style={{ borderColor: dragOver ? '#F0522B' : 'rgba(63,74,88,.2)', background: dragOver ? 'rgba(240,82,43,.04)' : 'transparent' }}
      >
        <Icon name="cloud_upload" size={28} />
        <div className="text-[13.5px] font-medium text-slate">{upload.isPending ? 'Uploading…' : 'Drag files here or click to upload'}</div>
        <div className="text-[11.5px]">RFQ · BOQ · Drawings · Images · Contracts · Excel · PDF · Email</div>
      </div>
      <div className="grid grid-cols-4 gap-3.5">
        {files.map((f) => (
          <a
            key={f.id}
            href={attachmentDownloadUrl(projectId, f.id)}
            className="relative bg-white border border-ink/[.08] rounded-xl p-4 group block"
          >
            <div
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeAttachment.mutate(f.id); }}
              className="absolute top-2.5 right-2.5 w-6 h-6 rounded-md flex items-center justify-center text-faint hover:text-danger hover:bg-dangerBg opacity-0 group-hover:opacity-100"
            >
              <Icon name="close" size={14} />
            </div>
            <Icon name={f.icon} size={24} color={f.color} />
            <div className="text-[12.5px] font-medium text-ink mt-2.5 truncate">{f.name}</div>
            <div className="text-[11px] text-muted mt-0.5">{f.meta}</div>
          </a>
        ))}
        {files.length === 0 && <div className="col-span-4 text-center text-sm text-muted py-6">No attachments yet.</div>}
      </div>
    </div>
  );
}
