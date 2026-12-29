import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../Pages/Stores/AuthStores';

const Create = () => {
    const { register, success, error, setError, setSuccess } = useAuthStore();
    const navigate = useNavigate();
    const [formData, setFormData] = React.useState({ name: '', username: '', email: '', password: '' });
    const [loading, setLoading] = React.useState(false);
    const [showPassword, setShowPassword] = React.useState(false);

    const handleChange = (event) => {
        setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
        if (error) setError(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const name = formData.name.trim();
        const username = formData.username.trim();
        const email = formData.email.trim();
        const password = formData.password;

        if (!name || !username || !email || !password) {
            setError('Fill in each field to create your account.');
            return;
        }
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
            setError('Choose a username with 3–20 letters, numbers, or underscores.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Enter a valid email address.');
            return;
        }
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password)) {
            setError('Use 8 or more characters with uppercase, lowercase, a number, and a symbol.');
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const created = await register({ name, username, email, password });
            if (created) {
                setTimeout(() => {
                    setSuccess(null);
                    setError(null);
                    navigate('/main');
                }, 1200);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#f7f8ff] px-4 py-6 text-slate-900 sm:px-8 sm:py-10">
            <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-36 h-96 w-96 rounded-full bg-purple-200/50 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-blue-200/50 blur-3xl" />

            <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col">
                <header className="flex items-center gap-3 px-1 sm:px-2">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-500 text-white shadow-lg shadow-violet-200">
                        <Sparkles size={20} strokeWidth={2.2} />
                    </span>
                    <span className="bg-gradient-to-r from-violet-700 via-fuchsia-600 to-orange-500 bg-clip-text font-serif text-xl font-bold italic tracking-tight text-transparent">Instagram</span>
                </header>

                <div className="my-auto grid items-center gap-8 py-8 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:py-12">
                    <section className="relative hidden min-h-[590px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-purple-600 to-blue-600 p-10 text-white shadow-2xl shadow-violet-200 md:flex md:flex-col md:justify-between lg:p-14">
                        <div aria-hidden="true" className="absolute -right-24 -top-20 h-72 w-72 rounded-full border border-white/15" />
                        <div aria-hidden="true" className="absolute -right-12 -top-8 h-48 w-48 rounded-full border border-white/15" />
                        <div aria-hidden="true" className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />

                        <div className="relative z-10 max-w-md">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium tracking-wide text-white/90 backdrop-blur">
                                <Sparkles size={14} /> A GOOD PLACE TO GET STARTED
                            </span>
                            <h1 className="mt-8 text-4xl font-semibold leading-[1.12] tracking-tight lg:text-5xl">
                                Make room for
                                <br />
                                more connection.
                            </h1>
                            <p className="mt-5 max-w-sm text-base leading-7 text-white/75">
                                Create your account to follow people, share moments, and be part of the conversation.
                            </p>
                        </div>

                        <div className="relative z-10 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
                            <div className="flex items-center justify-between">
                                <div className="flex -space-x-2">
                                    <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-violet-500 bg-amber-200 text-sm font-semibold text-amber-900">J</span>
                                    <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-violet-500 bg-sky-200 text-sm font-semibold text-sky-900">M</span>
                                    <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-violet-500 bg-rose-200 text-sm font-semibold text-rose-900">A</span>
                                </div>
                                <div className="flex items-center gap-4 text-white/90">
                                    <span className="inline-flex items-center gap-1.5 text-sm"><Heart size={16} /> Share</span>
                                    <span className="inline-flex items-center gap-1.5 text-sm"><MessageCircle size={16} /> Connect</span>
                                </div>
                            </div>
                            <p className="mt-4 text-sm text-white/75">Start with a hello. Find your people from there.</p>
                        </div>
                    </section>

                    <section className="mx-auto w-full max-w-md rounded-[1.75rem] border border-white/80 bg-white/90 p-6 shadow-xl shadow-slate-200/70 backdrop-blur sm:p-9 md:p-10">
                        <div className="mb-7">
                                <p className="text-sm font-semibold text-violet-600">Join the community</p>
                            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Create your account</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">A few details and you’re ready to find your people.</p>
                        </div>

                        {error && (
                            <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                                Account created. Taking you to your feed…
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <label className="block text-sm font-medium text-slate-700">
                                Name
                                <input
                                    type="text"
                                    name="name"
                                    autoComplete="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Your name"
                                    disabled={loading}
                                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Username
                                <input
                                    type="text"
                                    name="username"
                                    autoComplete="username"
                                    maxLength={20}
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="Choose a username"
                                    disabled={loading}
                                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
                                />
                                <span className="mt-1.5 block text-xs font-normal text-slate-400">3–20 characters. Letters, numbers, and underscores.</span>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Email address
                                <input
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    inputMode="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    disabled={loading}
                                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Password
                                <span className="relative mt-2 block">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        autoComplete="new-password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a password"
                                        disabled={loading}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((visible) => !visible)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 transition hover:text-violet-600"
                                    >
                                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </span>
                                <span className="mt-1.5 block text-xs font-normal text-slate-400">At least 8 characters with uppercase, lowercase, a number, and a symbol.</span>
                            </label>

                            <button
                                type="submit"
                                disabled={loading || success}
                                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-200 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                            >
                                {loading ? 'Creating your account…' : 'Create account'}
                                {!loading && <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-slate-500">
                            Already have an account?{' '}
                            <button type="button" onClick={() => navigate('/')} className="font-semibold text-violet-600 transition hover:text-violet-800">
                                Sign in
                            </button>
                        </p>
                    </section>
                </div>

                <footer className="pb-2 text-center text-xs text-slate-400">A welcoming place to share, follow, and connect.</footer>
            </div>
        </main>
    );
};

export default Create;
