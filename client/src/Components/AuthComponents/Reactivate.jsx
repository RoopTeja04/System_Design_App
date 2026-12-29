import React from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, ProfileAPI } from '@/Services/AuthAPI';

const Reactivate = () => {
    const navigate = useNavigate();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState('');

    const handleReactivate = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await loginUser({ email: email.trim(), password });
            if (!response.data.isDeactived) {
                setError('This account is already active. Please sign in.');
                return;
            }

            await ProfileAPI.put('/profile/reactivate-account', {
                userID: response.data.userID,
                status: true,
            });
            localStorage.setItem('Token', response.data.Token);
            localStorage.setItem('UserID', response.data.userID);
            navigate('/main', { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'We could not reactivate this account. Check your details and try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 px-4 py-10">
            <section className="w-full max-w-md rounded-3xl border border-white bg-white p-8 shadow-xl shadow-purple-100 sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-purple-600">Welcome back</p>
                <h1 className="mt-3 text-3xl font-bold text-gray-900">Reactivate your account</h1>
                <p className="mt-3 text-sm leading-6 text-gray-600">Sign in within 15 days to restore your account and cancel a pending deletion.</p>

                {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

                <form onSubmit={handleReactivate} className="mt-6 space-y-4">
                    <label className="block text-sm font-medium text-gray-700">
                        Email
                        <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100" />
                    </label>
                    <label className="block text-sm font-medium text-gray-700">
                        Password
                        <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100" />
                    </label>
                    <button type="submit" disabled={loading} className="w-full rounded-xl bg-purple-600 px-4 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60">
                        {loading ? 'Restoring account…' : 'Reactivate account'}
                    </button>
                </form>

                <button type="button" onClick={() => navigate('/')} className="mt-5 w-full text-sm font-medium text-gray-500 hover:text-gray-800">Back to sign in</button>
            </section>
        </main>
    );
};

export default Reactivate;
