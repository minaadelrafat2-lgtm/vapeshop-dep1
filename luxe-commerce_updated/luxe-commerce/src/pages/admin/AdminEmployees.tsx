import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAdminTable } from '@/hooks/useAdminTable';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import { DataTable } from '@/components/admin/AdminComponents';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import type { Employee, Branch } from '@/types';
import { formatDate } from '@/lib/utils';

interface EmployeeForm {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  position: string;
  branch_id: string;
  hire_date: string;
  status: string;
}

const emptyForm: EmployeeForm = {
  first_name: '', last_name: '', email: '', phone: '', position: '', branch_id: '', hire_date: '', status: 'active',
};

export default function AdminEmployees() {
  const { rows, loading, remove, insert, update } = useAdminTable<Employee>('employees', 'created_at', false);
  const { toast } = useToast();
  const [branches, setBranches] = useState<Branch[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('branches').select('*').order('name');
      setBranches((data ?? []) as Branch[]);
    })();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (e: Employee) => {
    setEditing(e);
    setForm({
      first_name: e.first_name,
      last_name: e.last_name,
      email: e.email,
      phone: e.phone ?? '',
      position: e.position ?? '',
      branch_id: e.branch_id ?? '',
      hire_date: e.hire_date ?? '',
      status: e.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim()) {
      toast('First name, last name and email are required', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      position: form.position.trim() || null,
      branch_id: form.branch_id || null,
      hire_date: form.hire_date || null,
      status: form.status,
    };
    const { error } = editing ? await update(editing.id, payload) : await insert(payload);
    setSaving(false);
    if (error) {
      toast(error, 'error');
    } else {
      toast(editing ? 'Employee updated' : 'Employee added', 'success');
      setFormOpen(false);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Employees" subtitle={`${rows.length} team members`} action={<Button onClick={openAdd}><Plus className="w-4 h-4" /> Add Employee</Button>} />
      <DataTable<Employee>
        loading={loading}
        rows={rows}
        columns={[
          { key: 'name', label: 'Name', render: (e) => <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-gold-500/15 text-gold-300 flex items-center justify-center text-sm font-bold">{e.first_name.charAt(0)}</div><div><p className="font-medium text-ink-100">{e.first_name} {e.last_name}</p><p className="text-xs text-ink-500">{e.email}</p></div></div> },
          { key: 'position', label: 'Position', render: (e) => <span className="text-ink-300">{e.position ?? '—'}</span> },
          { key: 'phone', label: 'Phone', render: (e) => <span className="text-ink-300">{e.phone ?? '—'}</span> },
          { key: 'hire_date', label: 'Hired', render: (e) => <span className="text-ink-300">{e.hire_date ? formatDate(e.hire_date) : '—'}</span> },
          { key: 'status', label: 'Status', render: (e) => <Badge color={e.status === 'active' ? 'success' : 'neutral'}>{e.status}</Badge> },
          { key: 'actions', label: '', render: (e) => (
            <div className="flex gap-2">
              <button onClick={() => openEdit(e)} className="text-ink-400 hover:text-gold-300"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => { remove(e.id); toast('Employee removed', 'info'); }} className="text-ink-400 hover:text-error-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ) },
        ]}
      />

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Employee' : 'Add Employee'} size="md">
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            <Input label="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="e.g. Sales Associate" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Branch" value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })}>
              <option value="">— Unassigned —</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
            <Input label="Hire Date" type="date" value={form.hire_date} onChange={(e) => setForm({ ...form, hire_date: e.target.value })} />
          </div>
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="on_leave">On Leave</option>
            <option value="inactive">Inactive</option>
            <option value="terminated">Terminated</option>
          </Select>
          <Button onClick={handleSubmit} disabled={saving} className="w-full">{saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Employee'}</Button>
        </div>
      </Modal>
    </div>
  );
}
