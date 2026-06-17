import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/users';
import { MapPin, Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface AddressForm {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  label: string;
  isDefault: boolean;
  phone: string;
}

const emptyForm: AddressForm = {
  street: '', city: '', state: '', zipCode: '',
  country: '', label: '', isDefault: false, phone: '',
};

export default function Addresses() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AddressForm>(emptyForm);

  const { data: addressesData, isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => userApi.getAddresses(),
  });

  const addresses = addressesData?.data?.data || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await userApi.updateAddress(editingId, form as any);
        toast.success('Address updated');
      } else {
        await userApi.addAddress(form as any);
        toast.success('Address added');
      }
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save address');
    }
  };

  const handleEdit = (address: any) => {
    setForm({
      street: address.street,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country,
      label: address.label || '',
      isDefault: address.isDefault,
      phone: address.phone || '',
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await userApi.deleteAddress(id);
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Address deleted');
    } catch (error: any) {
      toast.error('Failed to delete address');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Addresses</h1>
        <button onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}
          className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Address
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="font-semibold text-lg mb-4">{editingId ? 'Edit Address' : 'Add New Address'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
              <input
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="123 Main St"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
              <input value={form.zipCode} onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
              <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Home, Work, etc." className="input-field" />
            </div>
            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="text-primary-600" />
                Set as default address
              </label>
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update' : 'Save'} Address
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }}
                className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => <div key={i} className="card h-24"></div>)}
        </div>
      ) : addresses.length === 0 ? (
        <div className="card text-center py-12">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No addresses saved</h2>
          <p className="text-gray-600">Add an address for faster checkout</p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((address: any) => (
            <div key={address.id} className="card flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {address.label && (
                    <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                      {address.label}
                    </span>
                  )}
                  {address.isDefault && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-gray-900">{address.street}</p>
                <p className="text-sm text-gray-600">
                  {address.city}, {address.state} {address.zipCode}
                </p>
                <p className="text-sm text-gray-600">{address.country}</p>
                {address.phone && <p className="text-sm text-gray-500">{address.phone}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleEdit(address)} className="btn-secondary p-2">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(address.id)} className="btn-secondary p-2">
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
