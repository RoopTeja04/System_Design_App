import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { UserCircleIcon } from '@heroicons/react/24/outline';
import { FeedAPI } from '@/Services/AuthAPI';

const Header = () => {
    const navigate = useNavigate();
    const userID = localStorage.getItem('UserID');
    const [unreadCount, setUnreadCount] = React.useState(0);

    const loadUnreadCount = React.useCallback(async () => {
        if (!userID) return;
        try {
            const response = await FeedAPI.get(`/feed/notifications/${userID}`);
            setUnreadCount(response.data.unreadCount || 0);
        } catch {
            setUnreadCount(0);
        }
    }, [userID]);

    React.useEffect(() => {
        loadUnreadCount();
        const baseURL = FeedAPI.defaults.baseURL;
        if (!baseURL || typeof EventSource === 'undefined') return undefined;
        const events = new EventSource(`${baseURL}/feed/events`);
        events.onmessage = (event) => {
            const update = JSON.parse(event.data);
            if (update.userID === userID) loadUnreadCount();
        };
        return () => events.close();
    }, [loadUnreadCount, userID]);

    return (
        <header className="bg-white border-b border-gray-200 shadow-sm px-6 py-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold bg-linear-to-r from-purple-500 to-purple-600 bg-clip-text text-transparent">
                    Instagram
                </h1>

                <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
                    <NavLink to="/main/notifications" aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'} className="relative rounded-lg p-2 transition-colors duration-200 hover:bg-gray-100">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-gray-600">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                        </svg>
                        {unreadCount > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                    </NavLink>

                    <button
                        onClick={() => navigate('/main/profile')}
                        className="p-2 rounded-lg hover:bg-purple-50 transition-colors duration-200 group"
                    >
                        <UserCircleIcon className="w-8 h-8 text-gray-600 group-hover:text-purple-600 transition-colors duration-200" />
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Header;
