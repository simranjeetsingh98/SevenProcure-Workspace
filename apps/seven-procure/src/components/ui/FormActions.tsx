export function FormActions({ onCancel, submitLabel = 'Save', cancelLabel = 'Cancel' }: { onCancel: () => void; submitLabel?: string; cancelLabel?: string }) {
  return (
    <div className="flex justify-end gap-2.5 pt-2">
      <button type="button" onClick={onCancel} className="h-10 px-4 rounded-lg border border-ink/[.16] bg-white text-ink font-medium text-[13px]">
        {cancelLabel}
      </button>
      <button type="submit" className="h-10 px-5 rounded-lg border-none bg-brand hover:bg-brand-dark text-white font-semibold text-[13px] transition-colors">
        {submitLabel}
      </button>
    </div>
  );
}
