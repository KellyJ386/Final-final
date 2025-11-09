import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';

interface ChecklistTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  items: ChecklistTemplateItem[];
}

interface ChecklistTemplateItem {
  id?: string;
  text: string;
  requires_photo: boolean;
  requires_signature: boolean;
  order_index: number;
}

const templateTypes = ['opening', 'closing', 'maintenance', 'safety', 'event', 'other'];

export default function ChecklistTemplates() {
  const { profile } = useAuthStore();
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ChecklistTemplate | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'opening',
    description: '',
    items: [] as ChecklistTemplateItem[],
  });

  useEffect(() => {
    loadTemplates();
  }, [profile]);

  const loadTemplates = async () => {
    if (!profile?.organization_id) return;

    setIsLoading(true);
    try {
      const response = await apiEndpoints.checklists.getTemplates(
        profile.organization_id
      );
      setTemplates(response.data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTemplate = () => {
    setIsCreating(true);
    setFormData({
      name: '',
      type: 'opening',
      description: '',
      items: [
        { text: '', requires_photo: false, requires_signature: false, order_index: 0 },
      ],
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          text: '',
          requires_photo: false,
          requires_signature: false,
          order_index: formData.items.length,
        },
      ],
    });
  };

  const removeItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleSaveTemplate = async () => {
    if (!profile?.organization_id) return;

    if (!formData.name || formData.items.length === 0) {
      alert('Please provide a name and at least one checklist item');
      return;
    }

    try {
      const templateData = {
        ...formData,
        organization_id: profile.organization_id,
      };

      if (editingTemplate) {
        await apiEndpoints.checklists.updateTemplate(editingTemplate.id, templateData);
      } else {
        await apiEndpoints.checklists.createTemplate(templateData);
      }

      await loadTemplates();
      setIsCreating(false);
      setEditingTemplate(null);
      setFormData({ name: '', type: 'opening', description: '', items: [] });
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;

    try {
      await apiEndpoints.checklists.deleteTemplate(id);
      await loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      alert('Failed to delete template');
    }
  };

  if (isCreating || editingTemplate) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <Link
            to="/checklists"
            className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block"
          >
            ← Back to Checklists
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {editingTemplate ? 'Edit' : 'Create'} Checklist Template
          </h1>
        </div>

        <div className="card p-6 space-y-4">
          <div>
            <label className="label">Template Name *</label>
            <input
              type="text"
              className="input mt-1"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Morning Opening Checklist"
            />
          </div>

          <div>
            <label className="label">Type *</label>
            <select
              className="input mt-1"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              {templateTypes.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              className="input mt-1"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief description of when to use this checklist..."
              rows={2}
            />
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Checklist Items</h2>
            <button onClick={addItem} className="btn-secondary px-3 py-1 text-sm">
              + Add Item
            </button>
          </div>

          <div className="space-y-3">
            {formData.items.map((item, index) => (
              <div key={index} className="card p-4 bg-gray-50">
                <div className="space-y-3">
                  <div>
                    <input
                      type="text"
                      className="input text-sm"
                      value={item.text}
                      onChange={(e) => updateItem(index, 'text', e.target.value)}
                      placeholder="Enter checklist item..."
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={item.requires_photo}
                        onChange={(e) =>
                          updateItem(index, 'requires_photo', e.target.checked)
                        }
                        className="rounded border-gray-300 text-primary-600"
                      />
                      Requires Photo
                    </label>

                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={item.requires_signature}
                        onChange={(e) =>
                          updateItem(index, 'requires_signature', e.target.checked)
                        }
                        className="rounded border-gray-300 text-primary-600"
                      />
                      Requires Signature
                    </label>

                    <button
                      onClick={() => removeItem(index)}
                      className="ml-auto text-sm text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={handleSaveTemplate} className="btn-primary flex-1 h-12">
            {editingTemplate ? 'Update' : 'Create'} Template
          </button>
          <button
            onClick={() => {
              setIsCreating(false);
              setEditingTemplate(null);
            }}
            className="btn-secondary px-6"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/checklists"
            className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block"
          >
            ← Back to Checklists
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Checklist Templates</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage reusable checklist templates
          </p>
        </div>
        <button onClick={handleCreateTemplate} className="btn-primary px-4 py-2">
          + Create Template
        </button>
      </div>

      {isLoading ? (
        <div className="card p-12 text-center">
          <p className="text-gray-600">Loading templates...</p>
        </div>
      ) : templates.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-600">No templates created yet</p>
          <button
            onClick={handleCreateTemplate}
            className="btn-primary mt-4 inline-block"
          >
            Create First Template
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {templates.map((template) => (
            <div key={template.id} className="card p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {template.name}
                  </h3>
                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded mt-1 inline-block">
                    {template.type}
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3">{template.description}</p>

              <p className="text-sm text-gray-600 mb-4">
                {template.items?.length || 0} items
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingTemplate(template);
                    setFormData({
                      name: template.name,
                      type: template.type,
                      description: template.description,
                      items: template.items || [],
                    });
                  }}
                  className="btn-secondary flex-1 py-2 text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteTemplate(template.id)}
                  className="btn-danger px-4 py-2 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
