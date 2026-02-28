import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Pricing() {
    const { token, fetchUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Dynamically load Razorpay script
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const handleCheckout = async () => {
        setLoading(true);
        setError('');
        try {
            // Create Order
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/payments/create-order`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) throw new Error('Failed to create order');
            const order = await res.json();

            // For local testing without real keys, hit mock success
            if (order.key_id === "placeholder_key_id") {
                await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/payments/mock-success`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` }
                });
                await fetchUser(token);
                navigate('/dashboard');
                return;
            }

            // Initialize Razorpay
            const options = {
                key: order.key_id,
                amount: order.amount,
                currency: order.currency,
                name: "SecureShare",
                description: "Pro Verification Subscription",
                order_id: order.id,
                handler: async function (response) {
                    // In a real app, webhook handles the backend update. 
                    // We'll also just reload user state to reflect changes instantly.
                    await fetchUser(token);
                    navigate('/dashboard');
                },
                theme: {
                    color: "#1e3a8a"
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                setError("Payment failed. Please try again.");
            });
            rzp.open();

        } catch (err) {
            setError('Payment initialization failed. Ensure Razorpay is configured.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '900px' }}>
            <div className="text-center mb-12">
                <h1 style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '1rem' }}>Upgrade to Pro</h1>
                <p style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                    Remove limits to grow your business securely.
                </p>
            </div>

            {error && <div className="alert alert-error text-center">{error}</div>}

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {/* Free Tier */}
                <div className="glass-panel" style={{ flex: '1', minWidth: '300px', opacity: 0.8 }}>
                    <h2 className="mb-2">Starter</h2>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, margin: '1.5rem 0' }}>₹0<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span></div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <li>✅ 1 Client Portal</li>
                        <li>✅ Up to 5MB File Uploads</li>
                        <li>✅ Basic Security</li>
                        <li>❌ Email Notifications</li>
                    </ul>
                    <button className="btn btn-outline" style={{ width: '100%' }} disabled>Current Plan</button>
                </div>

                {/* Pro Tier */}
                <div className="glass-panel" style={{ flex: '1', minWidth: '300px', border: '2px solid var(--primary)', transform: 'scale(1.05)', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '-15px', right: '20px', background: 'var(--gradient-main)', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.875rem', fontWeight: 600 }}>RECOMMENDED</div>
                    <h2 className="mb-2" style={{ color: 'var(--primary)' }}>Professional</h2>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, margin: '1.5rem 0' }}>₹499<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span></div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <li>✨ Unlimited Client Portals</li>
                        <li>✨ Unlimited File Sizes</li>
                        <li>✨ Advanced Security & Encryption</li>
                        <li>✨ Priority Email Notifications</li>
                    </ul>
                    <button onClick={handleCheckout} className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Processing...' : 'Go Pro'}
                    </button>
                </div>
            </div>
        </div>
    );
}
