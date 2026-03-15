import { useState } from 'react';
import { Modal, FormInput, Btn } from './UI';
import { createDeal, createInvoice, createEmployee, createProduct } from '../utils/api';

const TYPES = [
  { value: 'deal',     label: 'Sales Deal' },
  { value: 'invoice',  label: 'Invoice' },
  { value: 'employee', label: 'Employee' },
  { value: 'product',  label: 'Product / SKU' },
];

const DEPTS  = ['Engineering','Sales','Operations','Finance','HR & Admin','Marketing'];
const STAGES = ['leads','qualified','proposal','negotiation','closing'];
const CATS   = ['Electronics','Raw Materials','Packaging','Components','Finished Goods'];

function DealForm({ data, set }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
      <FormInput label="Client Name" value={data.client||''} onChange={e=>set({...data,client:e.target.value})} placeholder="e.g. Acme Corp" required />
      <FormInput label="Deal Value ($)" type="number" value={data.value||''} onChange={e=>set({...data,value:e.target.value})} placeholder="120000" required />
      <FormInput label="Stage" type="select" value={data.stage||'leads'} onChange={e=>set({...data,stage:e.target.value})} options={STAGES} />
      <FormInput label="Expected Close" type="date" value={data.closeDate||''} onChange={e=>set({...data,closeDate:e.target.value})} />
      <div style={{gridColumn:'1/-1'}}>
        <FormInput label="Deal Title" value={data.title||''} onChange={e=>set({...data,title:e.target.value})} placeholder="e.g. Enterprise License Q2" required />
      </div>
    </div>
  );
}

function InvoiceForm({ data, set }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
      <FormInput label="Client" value={data.client||''} onChange={e=>set({...data,client:e.target.value})} placeholder="Client name" required />
      <FormInput label="Amount ($)" type="number" value={data.amount||''} onChange={e=>set({...data,amount:e.target.value})} placeholder="0.00" required />
      <FormInput label="Issue Date" type="date" value={data.issueDate||''} onChange={e=>set({...data,issueDate:e.target.value})} />
      <FormInput label="Due Date" type="date" value={data.dueDate||''} onChange={e=>set({...data,dueDate:e.target.value})} required />
      <div style={{gridColumn:'1/-1'}}>
        <FormInput label="Description" type="textarea" value={data.description||''} onChange={e=>set({...data,description:e.target.value})} placeholder="Invoice description" />
      </div>
    </div>
  );
}

function EmployeeForm({ data, set }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
      <FormInput label="Full Name" value={data.name||''} onChange={e=>set({...data,name:e.target.value})} placeholder="First Last" required />
      <FormInput label="Email" type="email" value={data.email||''} onChange={e=>set({...data,email:e.target.value})} placeholder="name@company.com" required />
      <FormInput label="Department" type="select" value={data.department||DEPTS[0]} onChange={e=>set({...data,department:e.target.value})} options={DEPTS} />
      <FormInput label="Title / Role" value={data.title||''} onChange={e=>set({...data,title:e.target.value})} placeholder="e.g. Senior Engineer" required />
      <FormInput label="Start Date" type="date" value={data.startDate||''} onChange={e=>set({...data,startDate:e.target.value})} required />
      <FormInput label="Salary ($)" type="number" value={data.salary||''} onChange={e=>set({...data,salary:e.target.value})} placeholder="Annual salary" />
    </div>
  );
}

function ProductForm({ data, set }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
      <FormInput label="Product Name" value={data.name||''} onChange={e=>set({...data,name:e.target.value})} placeholder="Product name" required />
      <FormInput label="SKU" value={data.sku||''} onChange={e=>set({...data,sku:e.target.value})} placeholder="e.g. EL-MCU-400" required />
      <FormInput label="Category" type="select" value={data.category||CATS[0]} onChange={e=>set({...data,category:e.target.value})} options={CATS} />
      <FormInput label="Unit Price ($)" type="number" value={data.unitPrice||''} onChange={e=>set({...data,unitPrice:e.target.value})} placeholder="0.00" required />
      <FormInput label="Initial Stock" type="number" value={data.stockQty||''} onChange={e=>set({...data,stockQty:e.target.value})} placeholder="0" />
      <FormInput label="Reorder Point" type="number" value={data.reorderPoint||''} onChange={e=>set({...data,reorderPoint:e.target.value})} placeholder="0" />
    </div>
  );
}

const apiFns = { deal: createDeal, invoice: createInvoice, employee: createEmployee, product: createProduct };
const forms  = { deal: DealForm, invoice: InvoiceForm, employee: EmployeeForm, product: ProductForm };

export default function AddRecordModal({ open, onClose, defaultType = 'deal', onSuccess, toast }) {
  const [type, setType]   = useState(defaultType);
  const [data, setData]   = useState({});
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFns[type](data);
      toast?.(`${TYPES.find(t=>t.value===type)?.label} saved successfully`, 'success');
      onSuccess?.();
      onClose();
      setData({});
    } catch (err) {
      toast?.(err.response?.data?.message || 'Failed to save record', 'error');
    } finally {
      setSaving(false);
    }
  };

  const FormComponent = forms[type];
  return (
    <Modal open={open} onClose={onClose} title="Add New Record"
      footer={<>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn variant="primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Record'}</Btn>
      </>}>
      <FormInput label="Record Type" type="select" value={type} onChange={e=>{setType(e.target.value);setData({});}} options={TYPES} />
      {FormComponent && <FormComponent data={data} set={setData} />}
    </Modal>
  );
}
