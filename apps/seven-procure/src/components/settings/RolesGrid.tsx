const ROLES = [
  { name: 'Admin', perms: ['Complete control', 'Users & Roles', 'Email Integration', 'Templates', 'Reports', 'Settings & Permissions'] },
  { name: 'Manager', perms: ['Review AI-created projects', 'Edit project details', 'Assign projects', 'Track team', 'Review commercial analysis', 'Approve completion', 'Dashboard & Reports'] },
  { name: 'Team Member', perms: ['Assigned projects', 'Update progress', 'Upload files', 'Enter auction data', 'Comments & Timeline'] },
];

export function RolesGrid() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {ROLES.map((r) => (
        <div key={r.name} className="bg-white border border-ink/[.08] rounded-2xl p-5">
          <div className="font-semibold text-[15px] text-ink mb-3">{r.name}</div>
          <div className="flex flex-col gap-2 text-[12.5px] text-slate">
            {r.perms.map((p) => (
              <div key={p}>✓ {p}</div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
