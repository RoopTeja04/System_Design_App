import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    HomeIcon,
    MagnifyingGlassIcon,
    ChatBubbleLeftRightIcon,
    BellIcon,
} from '@heroicons/react/24/outline';
import {
    HomeIcon as HomeIconSolid,
    MagnifyingGlassIcon as SearchIconSolid,
    ChatBubbleLeftRightIcon as MessagesIconSolid,
    BellIcon as BellIconSolid,
} from '@heroicons/react/24/solid';

const SideBar = () => {
    return (
        <aside className="w-16 shrink-0 h-full bg-white border-r border-gray-200 shadow-sm overflow-y-auto flex flex-col md:w-64">
            <div className="px-2 py-6 space-y-3 md:px-4 md:py-10 md:space-y-5">
                <NavLink
                    to="/main"
                    end
                    aria-label="Feed"
                    className={({ isActive }) =>
                        `flex items-center justify-center gap-3 px-2 py-3 rounded-lg transition-all duration-200 group md:justify-start md:px-4 ${
                            isActive
                                ? 'bg-linear-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 border border-gray-500'
                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-500'
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            {isActive ? (
                                <HomeIconSolid className="h-5 w-5" />
                            ) : (
                                <HomeIcon className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                            )}
                            <span className="hidden font-medium md:inline">Feed</span>
                        </>
                    )}
                </NavLink>

                <NavLink
                    to="/main/messages"
                    aria-label="Messages"
                    className={({ isActive }) =>
                        `flex items-center justify-center gap-3 px-2 py-3 rounded-lg transition-all duration-200 group md:justify-start md:px-4 ${
                            isActive
                                ? 'bg-linear-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 border border-gray-500'
                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-500'
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            {isActive ? <MessagesIconSolid className="h-5 w-5" /> : <ChatBubbleLeftRightIcon className="h-5 w-5" />}
                            <span className="hidden font-medium md:inline">Messages</span>
                        </>
                    )}
                </NavLink>

                <NavLink
                    to="/main/notifications"
                    aria-label="Notifications"
                    className={({ isActive }) =>
                        `flex items-center justify-center gap-3 px-2 py-3 rounded-lg transition-all duration-200 group md:justify-start md:px-4 ${
                            isActive
                                ? 'bg-linear-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 border border-gray-500'
                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-500'
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            {isActive ? <BellIconSolid className="h-5 w-5" /> : <BellIcon className="h-5 w-5" />}
                            <span className="hidden font-medium md:inline">Notifications</span>
                        </>
                    )}
                </NavLink>

                <NavLink
                    to="/main/search"
                    aria-label="Search"
                    className={({ isActive }) =>
                        `flex items-center justify-center gap-3 px-2 py-3 rounded-lg transition-all duration-200 group md:justify-start md:px-4 ${
                            isActive
                                ? 'bg-linear-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 border border-gray-500'
                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-500'
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            {isActive ? (
                                <SearchIconSolid className="h-5 w-5" />
                            ) : (
                                <MagnifyingGlassIcon className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                            )}
                            <span className="hidden font-medium md:inline">Search</span>
                        </>
                    )}
                </NavLink>
            </div>
        </aside>
    );
};

export default SideBar;
