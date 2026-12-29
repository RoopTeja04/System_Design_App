import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Heart, MessageCircle, UserPlus } from 'lucide-react';
import { FeedAPI } from '@/Services/AuthAPI';

const userID = localStorage.getItem('UserID');

const iconForType = (type) => {
    if (type === 'like') return <Heart size={17} className="text-rose-500" />;
    if (type === 'comment') return <MessageCircle size={17} className="text-blue-500" />;
    if (type === 'follow') return <UserPlus size={17} className="text-violet-600" />;
    return <Bell size={17} className="text-amber-500" />;
};

const Notifications = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    const loadNotifications = React.useCallback(async () => {
        if (!userID) return;
        try {
            const response = await FeedAPI.get(`/feed/notifications/${userID}`);
            setNotifications(response.data.notifications || []);
            if (response.data.unreadCount) {
                await FeedAPI.put('/feed/notifications/read', { userID });
                setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true })));
            }
        } catch {
            setError('Notifications could not load. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        loadNotifications();
        const baseURL = FeedAPI.defaults.baseURL;
        if (!baseURL || typeof EventSource === 'undefined') return undefined;

        const events = new EventSource(`${baseURL}/feed/events`);
        events.onmessage = (event) => {
            const update = JSON.parse(event.data);
            if (update.userID === userID) loadNotifications();
        };
        return () => events.close();
    }, [loadNotifications]);

    return (
        <section className="mx-auto max-w-3xl">
            <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-600">Stay in the loop</p>
                    <h1 className="mt-1 text-3xl font-bold text-slate-900">Notifications</h1>
                </div>
                <span className="mb-1 inline-flex items-center gap-2 text-xs font-medium text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Live</span>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                {loading ? (
                    <p className="p-8 text-center text-sm text-slate-500">Loading notifications…</p>
                ) : error ? (
                    <p role="alert" className="p-8 text-center text-sm text-rose-600">{error}</p>
                ) : notifications.length ? (
                    <ul className="divide-y divide-slate-100">
                        {notifications.map((notification) => (
                            <li key={notification._id}>
                                <button
                                    type="button"
                                    onClick={() => notification.postID ? navigate('/main') : notification.type === 'message' ? navigate(`/main/messages/${notification.actorID}`) : null}
                                    className={`flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-slate-50 sm:px-6 ${notification.isRead ? 'bg-white' : 'bg-violet-50/60'}`}
                                >
                                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-100">{iconForType(notification.type)}</span>
                                    <span className="min-w-0 flex-1 text-sm text-slate-700">
                                        <span className="font-semibold text-slate-900">{notification.actorName}</span>{' '}
                                        {notification.message}
                                        <span className="mt-1 block text-xs text-slate-400">{new Date(notification.createdAt).toLocaleString()}</span>
                                    </span>
                                    {!notification.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-violet-600" />}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="px-6 py-14 text-center">
                        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-violet-50 text-violet-600"><Bell size={23} /></span>
                        <h2 className="mt-4 font-semibold text-slate-800">You’re all caught up</h2>
                        <p className="mt-1 text-sm text-slate-500">Likes, comments, and new followers will show up here.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Notifications;
