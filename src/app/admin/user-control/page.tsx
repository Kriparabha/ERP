'use client';

import { useEffect, useState } from 'react';

interface Role {
  name: string;
  description: string;
  permissions: string[];
}

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: string;
}

const AVAILABLE_PERMISSIONS = [
  { value: 'admin:dashboard', label: 'View Admin Dashboard', desc: 'Allows viewing the administrative general overview statistics.' },
  { value: 'students:read', label: 'Read Student Directory', desc: 'Allows searching and viewing student demographic directories and fee details.' },
  { value: 'students:write', label: 'Write Student Data', desc: 'Allows adding new students or modifying existing records and properties.' },
  { value: 'fees:read', label: 'Read Fees Configuration', desc: 'Allows viewing course fees, collection schedules, and dynamic batch rules.' },
  { value: 'fees:write', label: 'Modify Fees & Exceptions', desc: 'Allows creating fee schedules, modifying student invoice terms, and configuring grace waivers.' },
  { value: 'documents:read', label: 'Read Document Registry', desc: 'Allows downloading and verifying student document files.' },
  { value: 'system:settings', label: 'System Access Control', desc: 'Allows configuring system policies, user roles, database integrations, and authorization mappings.' },
];

export default function UserControlPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'matrix' | 'users'>('matrix');

  // Role form states for checkbox modifications
  const [editingPermissions, setEditingPermissions] = useState<Record<string, string[]>>({});
  const [savingRole, setSavingRole] = useState<string | null>(null);

  // User form states for pending role changes
  const [pendingUserRoles, setPendingUserRoles] = useState<Record<string, string>>({});
  const [savingUser, setSavingUser] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rolesRes, usersRes] = await Promise.all([
        fetch('/api/permissions/roles').then(r => r.json()),
        fetch('/api/permissions/users').then(r => r.json())
      ]);

      if (rolesRes.success) {
        setRoles(rolesRes.roles);
        // Initialize permission checkboxes map
        const initialPermsMap: Record<string, string[]> = {};
        rolesRes.roles.forEach((r: Role) => {
          initialPermsMap[r.name] = r.permissions || [];
        });
        setEditingPermissions(initialPermsMap);
      }

      if (usersRes.success) {
        setUsers(usersRes.users);
      }
    } catch (err) {
      console.error('Failed to load user control configurations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckboxToggle = (roleName: string, permission: string) => {
    setEditingPermissions(prev => {
      const current = prev[roleName] || [];
      const updated = current.includes(permission)
        ? current.filter(p => p !== permission)
        : [...current, permission];
      return { ...prev, [roleName]: updated };
    });
  };

  const handleSaveRolePermissions = async (roleName: string) => {
    setSavingRole(roleName);
    try {
      const roleDesc = roles.find(r => r.name === roleName)?.description || '';
      const updatedPerms = editingPermissions[roleName] || [];

      const res = await fetch('/api/permissions/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: roleName,
          description: roleDesc,
          permissions: updatedPerms
        })
      });

      const data = await res.json();
      if (data.success) {
        alert(`Access permissions for role "${roleName}" saved successfully!`);
        // Trigger background session refresh
        fetch('/api/auth/me');
      } else {
        alert(`Failed to save role: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error saving role details:', err);
    } finally {
      setSavingRole(null);
    }
  };

  const handleUserRoleChange = (userId: string, newRole: string) => {
    setPendingUserRoles(prev => ({ ...prev, [userId]: newRole }));
  };

  const handleSaveUserRole = async (userId: string) => {
    const newRole = pendingUserRoles[userId];
    if (!newRole) return;

    setSavingUser(userId);
    try {
      const res = await fetch('/api/permissions/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: userId,
          role: newRole
        })
      });

      const data = await res.json();
      if (data.success) {
        alert(`User role updated to "${newRole}" successfully!`);
        // Clean pending state
        setPendingUserRoles(prev => {
          const updated = { ...prev };
          delete updated[userId];
          return updated;
        });
        // Reload directories
        loadData();
      } else {
        alert(`Failed to update role: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error updating user role assignment:', err);
    } finally {
      setSavingUser(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '4px' }}>🛡️ User Control & Access Rights</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configure role permissions instantly, assign security profiles, and grant operational rights.</p>
      </div>

      {/* Selector Subtabs */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', gap: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '12px', marginBottom: '24px' }}>
          <button
            onClick={() => setActiveSubTab('matrix')}
            style={{
              background: 'none',
              border: 'none',
              color: activeSubTab === 'matrix' ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: activeSubTab === 'matrix' ? '600' : '400',
              fontSize: '0.9rem',
              borderBottom: activeSubTab === 'matrix' ? '2px solid var(--primary)' : '2px solid transparent',
              paddingBottom: '8px',
              cursor: 'pointer'
            }}
          >
            🔒 Role Permissions Matrix
          </button>
          <button
            onClick={() => setActiveSubTab('users')}
            style={{
              background: 'none',
              border: 'none',
              color: activeSubTab === 'users' ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: activeSubTab === 'users' ? '600' : '400',
              fontSize: '0.9rem',
              borderBottom: activeSubTab === 'users' ? '2px solid var(--primary)' : '2px solid transparent',
              paddingBottom: '8px',
              cursor: 'pointer'
            }}
          >
            👥 User Role Assigner
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <div className="spinner" />
          </div>
        ) : activeSubTab === 'matrix' ? (
          /* Permission matrix */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {roles.map(role => (
              <div key={role.name} className="glass-panel" style={{ padding: '20px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ textTransform: 'capitalize', fontSize: '1.1rem', fontWeight: 600 }}>
                      🔑 Role: <span style={{ color: 'var(--primary)' }}>{role.name}</span>
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>{role.description}</p>
                  </div>
                  <button
                    onClick={() => handleSaveRolePermissions(role.name)}
                    className="btn btn-primary"
                    disabled={savingRole === role.name}
                    style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                  >
                    {savingRole === role.name ? 'Saving...' : 'Save Permissions'}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {AVAILABLE_PERMISSIONS.map(perm => {
                    const isChecked = (editingPermissions[role.name] || []).includes(perm.value);
                    return (
                      <label
                        key={perm.value}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                          padding: '12px',
                          borderRadius: 'var(--radius-sm)',
                          background: isChecked ? 'rgba(37, 99, 235, 0.04)' : 'rgba(255, 255, 255, 0.01)',
                          border: isChecked ? '1px solid rgba(37, 99, 235, 0.15)' : '1px solid rgba(255, 255, 255, 0.02)',
                          cursor: 'pointer',
                          transition: 'var(--transition)'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleCheckboxToggle(role.name, perm.value)}
                          style={{ marginTop: '3px', cursor: 'pointer' }}
                        />
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: isChecked ? '#fff' : 'var(--text-muted)' }}>
                            {perm.label}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {perm.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* User roles table */
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User ID</th>
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>Assigned Security Role</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => {
                  const pendingRole = pendingUserRoles[user.id];
                  const currentRole = pendingRole !== undefined ? pendingRole : user.role;
                  const isModified = pendingRole !== undefined && pendingRole !== user.role;

                  return (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td style={{ fontWeight: '600' }}>{user.id}</td>
                      <td>{user.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{user.email}</td>
                      <td>
                        <select
                          className="input-control select-control"
                          value={currentRole}
                          onChange={(e) => handleUserRoleChange(user.id, e.target.value)}
                          style={{ padding: '6px 12px', fontSize: '0.85rem', width: '150px' }}
                        >
                          <option value="admin">admin</option>
                          <option value="registrar">registrar</option>
                          <option value="finance">finance</option>
                          <option value="student">student</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => handleSaveUserRole(user.id)}
                          className="btn btn-primary"
                          disabled={!isModified || savingUser === user.id}
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.75rem',
                            opacity: isModified ? 1 : 0.4,
                            cursor: isModified ? 'pointer' : 'not-allowed'
                          }}
                        >
                          {savingUser === user.id ? 'Saving...' : 'Save Role'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
