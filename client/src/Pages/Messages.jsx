import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, UserRound } from 'lucide-react';
import { FeedAPI } from '@/Services/AuthAPI';

const userID = localStorage.getItem('UserID');

const Messages = () => {
    const navigate = useNavigate();
    const { personID } = useParams();
    const [conversations, setConversations] = React.useState([]);
    const [messages, setMessages] = React.useState([]);
    const [selectedPerson, setSelectedPerson] = React.useState(null);
    const [draft, setDraft] = React.useState('');
    const [loading, setLoading] = React.useState(true);
    const [sending, setSending] = React.useState(false);
    const [error, setError] = React.useState('');
    const endOfMessages = React.useRef(null);

    const loadConversations = React.useCallback(async () => {
        if (!userID) return;
        try {
            const response = await FeedAPI.get(`/feed/conversations/${userID}`);
            const next = response.data.conversations || [];
            setConversations(next);
            const target = personID
                ? next.find((item) => String(item.user._id) === personID)?.user || { _id: personID, name: 'New conversation' }
                : null;
            if (target) {
                setSelectedPerson(target);
            } else if (!personID) {
                setSelectedPerson((current) => current || next[0]?.user || null);
            }
        } catch {
            setError('Messages could not load. Check your connection and try again.');
        } finally {
            setLoading(false);
        }
    }, [personID]);

    const loadMessages = React.useCallback(async (targetID) => {
        if (!userID || !targetID || targetID === userID) {
            setMessages([]);
            return;
        }
        try {
            const response = await FeedAPI.get(`/feed/messages/${userID}/${targetID}`);
            setMessages(response.data.messages || []);
            await FeedAPI.put('/feed/messages/read', { userID, otherUserID: targetID });
            setConversations((current) => current.map((conversation) =>
                String(conversation.user._id) === String(targetID)
                    ? { ...conversation, unreadCount: 0 }
                    : conversation
            ));
        } catch {
            setError('This conversation could not be loaded.');
        }
    }, []);

    React.useEffect(() => {
        loadConversations();
    }, [loadConversations]);

    React.useEffect(() => {
        if (selectedPerson?._id) loadMessages(String(selectedPerson._id));
    }, [selectedPerson?._id, loadMessages]);

    React.useEffect(() => {
        endOfMessages.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    React.useEffect(() => {
        const baseURL = FeedAPI.defaults.baseURL;
        if (!baseURL || typeof EventSource === 'undefined') return undefined;
        const events = new EventSource(`${baseURL}/feed/events`);
        events.onmessage = (event) => {
            const update = JSON.parse(event.data);
            if (update.userID === userID || update.senderID === userID) {
                loadConversations();
                if (selectedPerson?._id) loadMessages(String(selectedPerson._id));
            }
        };
        return () => events.close();
    }, [selectedPerson?._id, loadConversations, loadMessages]);

    const openConversation = (person) => {
        setSelectedPerson(person);
        navigate(`/main/messages/${person._id}`);
    };

    const sendMessage = async (event) => {
        event.preventDefault();
        const message = draft.trim();
        if (!message || !selectedPerson?._id || sending) return;

        setSending(true);
        setError('');
        try {
            const response = await FeedAPI.post('/feed/messages', {
                senderID: userID,
                recipientID: String(selectedPerson._id),
                message,
            });
            setMessages((current) => current.some((item) => item._id === response.data.message._id)
                ? current
                : [...current, response.data.message]);
            setDraft('');
            loadConversations();
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Message could not be sent.');
        } finally {
            setSending(false);
        }
    };

    return (
        <section className="mx-auto max-w-6xl">
            <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-600">Your inbox</p>
                <h1 className="mt-1 text-3xl font-bold text-slate-900">Messages</h1>
            </div>

            <div className="grid min-h-[68vh] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-[300px_1fr]">
                <aside className={`${selectedPerson ? 'hidden md:block' : 'block'} border-r border-slate-100`}>
                    <div className="border-b border-slate-100 px-5 py-4">
                        <h2 className="font-semibold text-slate-900">Conversations</h2>
                    </div>
                    {loading ? (
                        <p className="p-5 text-sm text-slate-500">Loading conversations…</p>
                    ) : conversations.length ? (
                        <div className="max-h-[60vh] overflow-y-auto">
                            {conversations.map((conversation) => {
                                const person = conversation.user;
                                const active = String(selectedPerson?._id) === String(person._id);
                                return (
                                    <button key={person._id} type="button" onClick={() => openConversation(person)} className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-violet-50 ${active ? 'bg-violet-50' : ''}`}>
                                        {person.profilePic ? <img src={person.profilePic} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-white"><UserRound size={20} /></span>}
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold text-slate-800">{person.username || person.name}</span>
                                            <span className="block truncate text-xs text-slate-500">{conversation.lastMessage.message}</span>
                                        </span>
                                        {conversation.unreadCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">{conversation.unreadCount}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="px-5 py-10 text-center">
                            <p className="font-medium text-slate-700">No messages yet</p>
                            <p className="mt-1 text-sm text-slate-500">Visit search and message someone to start a conversation.</p>
                            <button type="button" onClick={() => navigate('/main/search')} className="mt-4 text-sm font-semibold text-violet-600">Find people</button>
                        </div>
                    )}
                </aside>

                <div className={`${selectedPerson ? 'flex' : 'hidden md:flex'} min-w-0 flex-col`}>
                    {selectedPerson ? (
                        <>
                            <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-6">
                                <button type="button" onClick={() => { setSelectedPerson(null); navigate('/main/messages'); }} className="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 md:hidden" aria-label="Back to conversations"><ArrowLeft size={19} /></button>
                                {selectedPerson.profilePic ? <img src={selectedPerson.profilePic} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-white"><UserRound size={19} /></span>}
                                <div><h2 className="font-semibold text-slate-900">{selectedPerson.username || selectedPerson.name}</h2><p className="text-xs text-emerald-600">Your conversation</p></div>
                            </header>
                            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-5 sm:px-6">
                                {!messages.length && <p className="mt-12 text-center text-sm text-slate-500">Say hello and start the conversation.</p>}
                                {messages.map((message) => {
                                    const mine = message.senderID === userID;
                                    return <div key={message._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}><p className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm ${mine ? 'rounded-br-md bg-gradient-to-r from-violet-600 to-blue-600 text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'}`}>{message.message}</p></div>;
                                })}
                                <div ref={endOfMessages} />
                            </div>
                            {error && <p role="alert" className="px-5 pt-2 text-sm text-rose-600">{error}</p>}
                            <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-slate-100 p-3 sm:p-4">
                                <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="Write a message…" aria-label="Message" className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100" />
                                <button type="submit" disabled={!draft.trim() || sending} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-violet-600 text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"><Send size={18} /></button>
                            </form>
                        </>
                    ) : (
                        <div className="hidden flex-1 flex-col items-center justify-center text-center md:flex">
                            <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-slate-800 text-slate-800"><Send size={25} /></span>
                            <h2 className="mt-4 text-xl font-semibold text-slate-900">Your messages</h2>
                            <p className="mt-1 text-sm text-slate-500">Choose a conversation or find someone new.</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Messages;
