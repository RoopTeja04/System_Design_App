import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { FeedAPI } from '@/Services/AuthAPI';

const Search = () => {
    const navigate = useNavigate();
    const currentUserID = localStorage.getItem('UserID');
    const [query, setQuery] = React.useState('');
    const [posts, setPosts] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');
    const [liveConnected, setLiveConnected] = React.useState(false);

    React.useEffect(() => {
        let active = true;

        const loadPosts = async () => {
            try {
                const response = await FeedAPI.get('/feed/all-posts');
                if (active) setPosts(response.data.allPosts || []);
            } catch {
                if (active) setError('We could not load posts. Please try again.');
            } finally {
                if (active) setLoading(false);
            }
        };

        loadPosts();
        const baseURL = FeedAPI.defaults.baseURL;
        const events = baseURL && typeof EventSource !== 'undefined'
            ? new EventSource(`${baseURL}/feed/events`)
            : null;

        if (events) {
            events.onopen = () => setLiveConnected(true);
            events.onerror = () => setLiveConnected(false);
            events.onmessage = (message) => {
                const update = JSON.parse(message.data);
                if (update.type !== 'connected') loadPosts();
            };
        }

        return () => {
            active = false;
            events?.close();
        };
    }, []);

    const normalizedQuery = query.trim().toLowerCase();
    const results = posts.filter((post) =>
        [post.title, post.des, post.profileName]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(normalizedQuery))
    );

    return (
        <section className="mx-auto max-w-4xl space-y-6">
            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-purple-600">
                    Discover
                </p>
                <h1 className="mt-2 text-3xl font-bold text-gray-900">Find something inspiring</h1>
                <p className="mt-2 text-gray-500">Search posts and people across the community.</p>
                <p className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-gray-500">
                    <span className={`h-2 w-2 rounded-full ${liveConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                    {liveConnected ? 'Live results' : 'Connecting to live results'}
                </p>
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm focus-within:border-purple-400 focus-within:ring-4 focus-within:ring-purple-100">
                <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-gray-400" />
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search titles, descriptions, or people"
                    className="w-full bg-transparent text-gray-900 outline-none placeholder:text-gray-400"
                    aria-label="Search posts and people"
                />
            </label>

            <div aria-live="polite">
                {loading ? (
                    <p className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">Loading posts…</p>
                ) : error ? (
                    <p role="alert" className="rounded-2xl bg-white p-8 text-center text-red-600 shadow-sm">{error}</p>
                ) : results.length ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {results.map((post) => (
                            <article key={post._id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                                {post.mediaURL && (
                                    post.mediaURL.includes('/video/') ? (
                                        <video controls className="h-48 w-full bg-black object-contain" aria-label={post.title}>
                                            <source src={post.mediaURL} />
                                        </video>
                                    ) : (
                                        <img src={post.mediaURL} alt={post.title} loading="lazy" className="h-48 w-full object-cover" />
                                    )
                                )}
                                <div className="space-y-2 p-5">
                                    <p className="text-sm font-medium text-purple-600">{post.profileName || 'Community member'}</p>
                                    <h2 className="text-lg font-semibold text-gray-900">{post.title}</h2>
                                    {post.des && <p className="line-clamp-3 text-sm leading-6 text-gray-600">{post.des}</p>}
                                    {post.userID && post.userID !== currentUserID && (
                                        <button type="button" onClick={() => navigate(`/main/messages/${post.userID}`)} className="mt-2 rounded-full border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50">
                                            Message
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                        <h2 className="font-semibold text-gray-800">{normalizedQuery ? 'No matches yet' : 'Nothing to discover just yet'}</h2>
                        <p className="mt-2 text-sm text-gray-500">{normalizedQuery ? 'Try a different name or keyword.' : 'Posts from the community will show up here.'}</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Search;
