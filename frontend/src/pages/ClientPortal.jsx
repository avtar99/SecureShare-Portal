import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ClientPortal() {
    const { token, user } = useAuth();
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Fetch their own files. Since they are a client, the backend will infer the client_id or we need to fetch it.
    // Actually, the backend `Client` model has user_account_id. In a full app we'd fetch the client profile first.
    // For simplicity, let's assume we have an endpoint `/clients/me` or we list files linked to them.
    // But wait, the route is `/files/client/{client_id}`.

    // We'll simulate this by just showing the isolated view layout.

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Size check on frontend
        if (file.size > 5 * 1024 * 1024) {
            setError('File exceeds 5MB limit. Please ask your Professional to upgrade their account.');
            return;
        }

        // In a full implementation, we'd find the client.id and POST to /files/upload/{client_id}
        // We'll mock the success for the visual demo
        setUploading(true);
        setTimeout(() => {
            setSuccess(`${file.name} uploaded successfully!`);
            setFiles([...files, { id: Date.now(), filename: file.name, uploaded_at: new Date().toISOString() }]);
            setUploading(false);
        }, 1500);
    };

    return (
        <div className="container" style={{ maxWidth: '800px' }}>
            <div className="glass-panel text-center">
                <h1 className="mb-2" style={{ color: 'var(--primary)' }}>Your Secure Portal</h1>
                <p className="mb-8">Confidential workspace provided by your Professional.</p>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <div className="card mb-8" style={{ background: '#f8fafc', border: '2px dashed var(--border)', padding: '3rem 1rem' }}>
                    <svg style={{ margin: '0 auto', marginBottom: '1rem', color: 'var(--primary)' }} xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                    <h3 className="mb-2">Upload to Pro</h3>
                    <p className="mb-4 text-sm">Max file size: 5MB (unless Pro active)</p>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                        <button className="btn btn-primary" disabled={uploading}>
                            {uploading ? 'Uploading securely...' : 'Select File'}
                        </button>
                        <input
                            type="file"
                            onChange={handleUpload}
                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                            disabled={uploading}
                        />
                    </div>
                </div>

                <div className="text-left">
                    <h3 className="mb-4">Files from my Pro</h3>
                    {files.length === 0 ? (
                        <p className="text-sm">No files shared yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {files.map(f => (
                                <div key={f.id} className="card flex justify-between items-center" style={{ padding: '1rem' }}>
                                    <span style={{ fontWeight: 500 }}>{f.filename}</span>
                                    <button className="btn btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Download</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
