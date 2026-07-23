'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SelectField, TextField } from '@/components/ui/Field';
import { FormActions } from '@/components/ui/FormActions';
import { useUsers } from '@/hooks/useUsers';
import { useSettingsLists } from '@/hooks/useSettingsLists';
import { useStrategies } from '@/hooks/useStrategies';
import { useClients } from '@/hooks/useClients';
import { useCreateProject, useUpdateProject, type NewProjectInput } from '@/hooks/useProjects';
import type { AuctionType, ExpenditureType, Priority, Project } from '@/types';

interface ProjectFormProps {
  mode: 'create' | 'edit';
  project?: Project;
}

const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];

export function ProjectForm({ mode, project }: ProjectFormProps) {
  const router = useRouter();
  const { data: clients } = useClients();
  const { data: teamMembers } = useUsers();
  const { data: lists } = useSettingsLists();
  const { data: strategies } = useStrategies();
  const categories = lists.categories ?? [];
  const businessUnits = lists.businessunits ?? [];
  const expenditureTypes = lists.expenditure ?? [];
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();

  const [name, setName] = useState(project?.name ?? '');
  const [clientId, setClientId] = useState(project?.clientId ?? clients[0]?.id ?? '');
  const [category, setCategory] = useState(project?.category ?? categories[0] ?? '');
  const [businessUnit, setBusinessUnit] = useState(project?.businessUnit ?? businessUnits[0] ?? '');
  const [auctionType, setAuctionType] = useState<AuctionType>(project?.auctionType ?? 'Reverse');
  const [strategy, setStrategy] = useState(project?.strategy ?? strategies[0]?.name ?? '');
  const [priority, setPriority] = useState<Priority>(project?.priority ?? 'Medium');
  const [assigneeId, setAssigneeId] = useState(project?.assigneeId ?? teamMembers[0]?.id ?? '');
  const [ownerId, setOwnerId] = useState(project?.ownerId ?? teamMembers[0]?.id ?? '');
  const [start, setStart] = useState(project?.start ?? new Date().toISOString().slice(0, 10));
  const [auctionDate, setAuctionDate] = useState(project?.auctionDate ?? '');
  const [expenditureType, setExpenditureType] = useState<ExpenditureType>((project?.expenditureType as ExpenditureType) ?? (expenditureTypes[0] as ExpenditureType) ?? 'Capex');
  const [amount, setAmount] = useState(String(project?.addressableSpend ?? project?.benchmarkPrice ?? ''));
  const [participants, setParticipants] = useState(String(project?.participants ?? 5));

  // Clients/team/categories/strategies all load asynchronously (React Query) —
  // backfill each default selection once its data arrives, since the initial
  // useState calls above ran before any of it existed.
  useEffect(() => {
    if (project) return;
    if (!clientId && clients.length > 0) setClientId(clients[0].id);
    if (!category && categories.length > 0) setCategory(categories[0]);
    if (!businessUnit && businessUnits.length > 0) setBusinessUnit(businessUnits[0]);
    if (!strategy && strategies.length > 0) setStrategy(strategies[0].name);
    if (!assigneeId && teamMembers.length > 0) setAssigneeId(teamMembers[0].id);
    if (!ownerId && teamMembers.length > 0) setOwnerId(teamMembers[0].id);
  }, [project, clientId, clients, category, categories, businessUnit, businessUnits, strategy, strategies, assigneeId, ownerId, teamMembers]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !clientId || !auctionDate) return;

    const amountNum = Number(amount) || undefined;
    const base = {
      name: name.trim(),
      clientId,
      category,
      businessUnit,
      auctionType,
      strategy,
      priority,
      assigneeId,
      ownerId,
      start,
      auctionDate,
      expenditureType,
      participants: Number(participants) || 0,
      addressableSpend: auctionType === 'Reverse' ? amountNum : undefined,
      benchmarkPrice: auctionType === 'Forward' ? amountNum : undefined,
    };

    if (mode === 'edit' && project) {
      updateProject.mutate({ id: project.id, patch: base }, { onSuccess: () => router.push(`/projects/${project.id}`) });
    } else {
      createProject.mutate(base as NewProjectInput, { onSuccess: (created) => router.push(`/projects/${created.id}`) });
    }
  }

  return (
    <form onSubmit={submit} className="bg-white border border-ink/[.08] rounded-2xl p-6 flex flex-col gap-5 max-w-3xl">
      <TextField label="Project Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. CNC Machine Center Procurement" />

      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Client" required value={clientId} onChange={(e) => setClientId(e.target.value)}>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SelectField>
        <SelectField label="Business Unit" value={businessUnit} onChange={(e) => setBusinessUnit(e.target.value)}>
          {businessUnits.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Procurement Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </SelectField>
        <SelectField label="Expenditure Type" value={expenditureType} onChange={(e) => setExpenditureType(e.target.value as ExpenditureType)}>
          {expenditureTypes.map((e2) => (
            <option key={e2} value={e2}>{e2}</option>
          ))}
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Auction Type" value={auctionType} onChange={(e) => setAuctionType(e.target.value as AuctionType)}>
          <option value="Reverse">Reverse</option>
          <option value="Forward">Forward</option>
        </SelectField>
        <SelectField label="Auction Strategy" value={strategy} onChange={(e) => setStrategy(e.target.value)}>
          {strategies.map((s) => (
            <option key={s.name} value={s.name}>{s.name}</option>
          ))}
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Assigned User" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
          {teamMembers.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </SelectField>
        <SelectField label="Project Owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
          {teamMembers.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </SelectField>
        <TextField label="Start Date" type="date" required value={start} onChange={(e) => setStart(e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <TextField label="Auction Date" type="date" required value={auctionDate} onChange={(e) => setAuctionDate(e.target.value)} />
        <TextField
          label={auctionType === 'Reverse' ? 'Addressable Spend (₹)' : 'Benchmark Price (₹)'}
          type="number"
          min={0}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 8600000"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <TextField label="Participants Invited" type="number" min={0} value={participants} onChange={(e) => setParticipants(e.target.value)} />
      </div>

      <FormActions onCancel={() => router.back()} submitLabel={mode === 'edit' ? 'Save Changes' : 'Create Project'} />
    </form>
  );
}
