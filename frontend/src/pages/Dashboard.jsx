import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [showAddClient, setShowAddClient] = useState(false);
    const [newClientName, setNewClientName] = useState('');
    const [newClientEmail, setNewClientEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/clients/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setClients(await response.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddClient = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/clients/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name: newClientName, email: newClientEmail })
            });

            if (response.ok) {
                setSuccess('Client added successfully. An invitation email logic was triggered.');
                setShowAddClient(false);
                setNewClientName('');
                setNewClientEmail('');
                fetchClients();
            } else {
                const data = await response.json();
                if (response.status === 402) {
                    // Paywall hit
                    navigate('/pricing');
                } else {
                    setError(data.detail || 'Failed to add client');
                }
            }
        } catch (e) {
            setError('An error occurred');
        }
    };

    return (
        <div className="container">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 style={{ color: 'var(--primary)' }}>Professional Dashboard</h1>
                    <p>Manage your clients and secure files.</p>
                </div>
                <div>
                    {!user?.subscription_active && (
                        <button onClick={() => navigate('/pricing')} className="btn btn-outline" style={{ marginRight: '1rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                            ⭐ Upgrade to Pro
                        </button>
                    )}
                    <button onClick={() => setShowAddClient(!showAddClient)} className="btn btn-primary">
                        + Create New Client
                    </button>
                </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {showAddClient && (
                <div className="card mb-8">
                    <h3 className="mb-4">Add New Client</h3>
                    <form onSubmit={handleAddClient} className="flex gap-4 items-center">
                        <div className="flex-1">
                            <input type="text" className="form-control" placeholder="Client Name" value={newClientName} onChange={e => setNewClientName(e.target.value)} required />
                        </div>
                        <div className="flex-1">
                            <input type="email" className="form-control" placeholder="Client Email" value={newClientEmail} onChange={e => setNewClientEmail(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary">Send Invite</button>
                        <button type="button" onClick={() => setShowAddClient(false)} className="btn btn-outline">Cancel</button>
                    </form>
                </div>
            )}

            <div className="glass-panel">
                <h3 className="mb-4">Active Clients</h3>
                {clients.length === 0 ? (
                    <p className="text-center py-8">You don't have any clients yet. Add one to get started.</p>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {clients.map(client => (
                            <div key={client.id} className="card">
                                <h4 style={{ color: 'var(--primary)' }}>{client.name}</h4>
                                <p className="text-sm mb-4">{client.email}</p>
                                <button className="btn btn-outline" style={{ width: '100%' }}>View Files</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
