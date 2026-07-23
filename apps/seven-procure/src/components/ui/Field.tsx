export function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <span className="text-[12.5px] font-medium text-slate">
      {children}
      {required && <span className="text-brand"> *</span>}
    </span>
  );
}

const inputClass = 'h-[38px] rounded-lg border border-ink/[.16] px-3 text-[13.5px] text-ink bg-white w-full';

export function TextField({
  label,
  required,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; required?: boolean }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <Label required={required}>{label}</Label>
      <input {...props} className={inputClass} />
    </label>
  );
}

export function TextAreaField({
  label,
  required,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; required?: boolean }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <Label required={required}>{label}</Label>
      <textarea {...props} className={`${inputClass} h-auto py-2 min-h-[80px] resize-y`} />
    </label>
  );
}

export function SelectField({
  label,
  required,
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <Label required={required}>{label}</Label>
      <select
        {...props}
        className={`${inputClass} pr-8 appearance-none cursor-pointer`}
        style={{
          backgroundImage:
            "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%226%22><path d=%22M0 0L5 6L10 0Z%22 fill=%22%235A6472%22/></svg>')",
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 12px center',
        }}
      >
        {children}
      </select>
    </label>
  );
}
