import { useState, useEffect } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../utils/api';

function Goals() {
  const { user, hasPermission } = useAuth();
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({
    goalName: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    description: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const response = await getGoals();
      setGoals(response.data || []);
    } catch (err) {
      console.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const goalData = {
        ...form,
        targetAmount: parseFloat(form.targetAmount),
        currentAmount: parseFloat(form.currentAmount || 0)
      };
      
      if (editingGoal) {
        await updateGoal(editingGoal.id, goalData);
      } else {
        await createGoal(goalData);
      }
      
      setForm({
        goalName: '',
        targetAmount: '',
        currentAmount: '',
        deadline: '',
        description: ''
      });
      setShowForm(false);
      setEditingGoal(null);
      loadGoals();
    } catch (err) {
      console.error('Failed to save goal');
      alert('Failed to save goal. Please try again.');
    }
  };

  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      goalName: goal.goalName,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline,
      description: goal.description
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      try {
        await deleteGoal(id);
        loadGoals();
      } catch (err) {
        console.error('Failed to delete goal');
      }
    }
  };

  const canManageGoals = () => {
    return hasPermission('manage_goals') || user?.role === ROLES.PRIMARY_USER;
  };

  const calculateProgress = (goal) => {
    const percentage = (goal.currentAmount / goal.targetAmount) * 100;
    return Math.min(percentage, 100);
  };

  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const end = new Date(deadline);
    const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) {
    return <div className="loading">Loading goals...</div>;
  }

  return (
    <div className="goals-container" style={{ padding: '2rem', background: '#f5f5f5', minHeight: 'calc(100vh - 64px)' }}>
      <div className="goals-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', maxWidth: '1200px', margin: '0 auto 2rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#333' }}>Financial Goals</h1>
        {canManageGoals() && (
          <button 
            onClick={() => setShowForm(true)}
            style={{ padding: '0.75rem 2rem', background: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}
          >
            Add Goal
          </button>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="modal" style={{ background: 'white', padding: '2.5rem', borderRadius: '10px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2>{editingGoal ? 'Edit Goal' : 'Add New Goal'}</h2>
              <button onClick={() => { setShowForm(false); setEditingGoal(null); }} style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Goal Name</label>
                <input
                  type="text"
                  value={form.goalName}
                  onChange={e => setForm({...form, goalName: e.target.value})}
                  required
                  placeholder="e.g., Emergency Fund, Vacation, New Car"
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Target Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.targetAmount}
                    onChange={e => setForm({...form, targetAmount: e.target.value})}
                    required
                    style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Current Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.currentAmount}
                    onChange={e => setForm({...form, currentAmount: e.target.value})}
                    style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Deadline</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={e => setForm({...form, deadline: e.target.value})}
                  required
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  rows="3"
                  placeholder="Why is this goal important to you?"
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px', fontFamily: 'inherit', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '1rem', background: 'transparent', border: '2px solid #ddd', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '1rem', background: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}>
                  {editingGoal ? 'Update' : 'Create'} Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {goals.map(goal => {
          const progress = calculateProgress(goal);
          const daysLeft = getDaysRemaining(goal.deadline);
          const isCompleted = progress >= 100;
          const isOverdue = daysLeft < 0;
          
          return (
            <div key={goal.id} style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'relative', overflow: 'hidden' }}>
              {isCompleted && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#4caf50', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
                  ✓ Completed
                </div>
              )}
              
              <h3 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0', paddingRight: isCompleted ? '100px' : '0' }}>{goal.goalName}</h3>
              {goal.description && (
                <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{goal.description}</p>
              )}
              
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: '#666' }}>Progress</span>
                  <span style={{ fontWeight: '700' }}>{progress.toFixed(1)}%</span>
                </div>
                <div style={{ width: '100%', height: '10px', background: '#e0e0e0', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${progress}%`, 
                    height: '100%', 
                    background: isCompleted ? '#4caf50' : 'linear-gradient(90deg, #667eea, #764ba2)',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#666' }}>Current</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#667eea' }}>${goal.currentAmount || 0}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', color: '#666' }}>Target</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#333' }}>${goal.targetAmount}</div>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>Deadline: {new Date(goal.deadline).toLocaleDateString()}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: '600', color: isOverdue ? '#f44336' : daysLeft < 30 ? '#ff9800' : '#4caf50' }}>
                  {isOverdue ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days remaining`}
                </div>
              </div>

              {canManageGoals() && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleEdit(goal)} style={{ flex: 1, padding: '0.5rem', background: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(goal.id)} style={{ flex: 1, padding: '0.5rem', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Delete</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {goals.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#666' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎯</div>
          <h2>No goals yet</h2>
          <p>{canManageGoals() ? 'Set your first financial goal and start working towards it!' : ''}</p>
        </div>
      )}
    </div>
  );
}

export default Goals;
