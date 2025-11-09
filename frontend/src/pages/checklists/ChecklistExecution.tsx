import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiEndpoints } from '../../lib/api';
import { format } from 'date-fns';

interface ChecklistItem {
  id: string;
  text: string;
  requires_photo: boolean;
  requires_signature: boolean;
  order_index: number;
  completed: boolean;
  notes?: string;
  photo_url?: string;
}

interface ChecklistExecutionDetail {
  id: string;
  template_name: string;
  template_description: string;
  status: string;
  started_at: string;
  completed_at?: string;
  started_by_name: string;
  items: ChecklistItem[];
}

export default function ChecklistExecution() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [checklist, setChecklist] = useState<ChecklistExecutionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [itemNotes, setItemNotes] = useState('');

  useEffect(() => {
    loadChecklist();
  }, [id]);

  const loadChecklist = async () => {
    if (!id) return;

    setIsLoading(true);
    try {
      const response = await apiEndpoints.checklists.getExecutionById(id);
      setChecklist(response.data);
    } catch (error) {
      console.error('Error loading checklist:', error);
      alert('Failed to load checklist');
      navigate('/checklists');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleItem = async (itemId: string, completed: boolean) => {
    if (!id || !checklist) return;

    try {
      const updatedItems = checklist.items.map((item) =>
        item.id === itemId ? { ...item, completed } : item
      );

      await apiEndpoints.checklists.updateExecution(id, {
        items: updatedItems,
      });

      setChecklist({ ...checklist, items: updatedItems });
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Failed to update item');
    }
  };

  const saveItemNotes = async (itemId: string) => {
    if (!id || !checklist) return;

    try {
      const updatedItems = checklist.items.map((item) =>
        item.id === itemId ? { ...item, notes: itemNotes } : item
      );

      await apiEndpoints.checklists.updateExecution(id, {
        items: updatedItems,
      });

      setChecklist({ ...checklist, items: updatedItems });
      setSelectedItemId(null);
      setItemNotes('');
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('Failed to save notes');
    }
  };

  const completeChecklist = async () => {
    if (!id || !checklist) return;

    const allCompleted = checklist.items.every((item) => item.completed);
    if (!allCompleted) {
      const proceed = window.confirm(
        'Not all items are completed. Are you sure you want to submit this checklist?'
      );
      if (!proceed) return;
    }

    setIsSaving(true);
    try {
      await apiEndpoints.checklists.completeExecution(id, {
        signature: 'Digital Signature', // In production, use proper signature capture
      });

      alert('Checklist completed successfully!');
      navigate('/checklists');
    } catch (error) {
      console.error('Error completing checklist:', error);
      alert('Failed to complete checklist');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-600">Loading checklist...</p>
      </div>
    );
  }

  if (!checklist) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-600">Checklist not found</p>
        <Link to="/checklists" className="btn-primary mt-4 inline-block">
          Back to Checklists
        </Link>
      </div>
    );
  }

  const completedCount = checklist.items.filter((item) => item.completed).length;
  const totalCount = checklist.items.length;
  const progress = (completedCount / totalCount) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/checklists"
          className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block"
        >
          ← Back to Checklists
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{checklist.template_name}</h1>
        <p className="text-sm text-gray-600 mt-1">{checklist.template_description}</p>
      </div>

      {/* Progress */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Progress</span>
          <span className="text-sm font-semibold">
            {completedCount} of {totalCount} items
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-primary-600 h-3 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
          <span>Started: {format(new Date(checklist.started_at), 'MMM d, h:mm a')}</span>
          <span>By: {checklist.started_by_name}</span>
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3">
        {checklist.items
          .sort((a, b) => a.order_index - b.order_index)
          .map((item) => (
            <div key={item.id} className="card p-4">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={(e) => toggleItem(item.id, e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  disabled={checklist.status === 'completed'}
                />

                <div className="flex-1">
                  <p
                    className={`text-base ${
                      item.completed
                        ? 'text-gray-500 line-through'
                        : 'text-gray-900'
                    }`}
                  >
                    {item.text}
                  </p>

                  <div className="flex gap-3 mt-2">
                    {item.requires_photo && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        📷 Photo required
                      </span>
                    )}
                    {item.requires_signature && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                        ✍️ Signature required
                      </span>
                    )}
                  </div>

                  {item.notes && (
                    <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">
                      Note: {item.notes}
                    </p>
                  )}

                  {selectedItemId === item.id ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        className="input w-full text-sm"
                        placeholder="Add notes..."
                        value={itemNotes}
                        onChange={(e) => setItemNotes(e.target.value)}
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveItemNotes(item.id)}
                          className="btn-primary px-3 py-1 text-sm"
                        >
                          Save Note
                        </button>
                        <button
                          onClick={() => {
                            setSelectedItemId(null);
                            setItemNotes('');
                          }}
                          className="btn-secondary px-3 py-1 text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    checklist.status !== 'completed' && (
                      <button
                        onClick={() => {
                          setSelectedItemId(item.id);
                          setItemNotes(item.notes || '');
                        }}
                        className="text-sm text-primary-600 hover:text-primary-700 mt-2"
                      >
                        {item.notes ? 'Edit note' : '+ Add note'}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Complete Button */}
      {checklist.status !== 'completed' && (
        <div className="card p-6">
          <button
            onClick={completeChecklist}
            disabled={isSaving}
            className="btn-primary w-full h-12 text-base"
          >
            {isSaving ? 'Completing...' : 'Complete Checklist'}
          </button>
          <p className="text-xs text-gray-600 text-center mt-2">
            {completedCount < totalCount &&
              `${totalCount - completedCount} items remaining`}
          </p>
        </div>
      )}

      {checklist.status === 'completed' && (
        <div className="card p-6 bg-green-50 border-green-200">
          <div className="text-center">
            <div className="text-4xl mb-2">✅</div>
            <p className="text-lg font-semibold text-green-900">
              Checklist Completed
            </p>
            <p className="text-sm text-green-700 mt-1">
              Completed on {format(new Date(checklist.completed_at!), 'MMMM d, yyyy')} at{' '}
              {format(new Date(checklist.completed_at!), 'h:mm a')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
