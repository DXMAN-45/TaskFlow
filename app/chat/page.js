"use client";

import { useEffect, useRef, useState } from "react";
import {
    AlertCircle,
    ChevronRight,
    LoaderCircle,
    MessageCircle,
    RefreshCw,
    Send,
} from "lucide-react";

import WorkspaceSwitcher from "../component/WorkspaceSwitcher";
import Sidebar from "../component/Sidebar";
import Sidebarmob from "../component/Sidebarmob";
import { createClient } from "@ably/pubsub-device";
import {
    createChatClient,
    ChatMessageEventType,
    PresenceEventType,
} from "@ably/chat";

const MAX_MESSAGE_LENGTH = 2000;

function getInitials(name = "User") {
    return String(name)
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function formatMessageTime(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
    });
}

function formatMessageDay(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
        return "Yesterday";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default function GlobalChatPage() {
    const [messages, setMessages] = useState([]);
    const [currentUserId, setCurrentUserId] = useState("");

    const [messageInput, setMessageInput] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);

    const [pageError, setPageError] = useState("");
    const [sendError, setSendError] = useState("");
    const [realtimeWarning, setRealtimeWarning] = useState(false);

    const [activeWorkspaceId, setActiveWorkspaceId] = useState("");
    const [realtimeStatus, setRealtimeStatus] = useState("connecting");
    const [typingUserIds, setTypingUserIds] = useState([]);
    const [onlineMembers, setOnlineMembers] = useState([]);

    const messagesEndRef = useRef(null);
    const chatClientRef = useRef(null);
    const roomRef = useRef(null);
    const currentUserIdRef = useRef("");
    const connectionStateRef = useRef("initialized");

    // ============================================
    // LOAD MESSAGES AND CURRENT USER
    // ============================================

    async function loadMessages(signal) {
        setIsLoading(true);
        setPageError("");

        try {
            const [chatResponse, sessionResponse] = await Promise.all([
                fetch("/api/workspaces/chat", {
                    cache: "no-store",
                    signal,
                }),
                fetch("/api/auth/session", {
                    cache: "no-store",
                    signal,
                }),
            ]);

            const chatData = await chatResponse.json();
            const sessionData = await sessionResponse.json();

            if (!chatResponse.ok) {
                throw new Error(
                    chatData.message || "Unable to load workspace chat."
                );
            }

            const userId =
                sessionData?.user?.id ||
                sessionData?.user?._id ||
                "";

            setCurrentUserId(String(userId));
            currentUserIdRef.current = String(userId);

            setMessages(
                Array.isArray(chatData.messages)
                    ? chatData.messages
                    : []
            );
        } catch (error) {
            if (error.name === "AbortError") return;

            console.error("Global chat loading error:", error);

            setPageError(
                error.message || "Unable to load workspace chat."
            );
        } finally {
            if (!signal?.aborted) {
                setIsLoading(false);
            }
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        loadMessages(controller.signal);

        return () => controller.abort();
    }, []);

    // ============================================
    // ABLY REALTIME CONNECTION
    // ============================================

    useEffect(() => {
        let cancelled = false;
        let pubsubClient;
        let chatClient;
        let room;

        let messageSubscription;
        let typingSubscription;
        let presenceSubscription;

        let receiptsChannel;
        let receiptListener;

        let presenceEntered = false;
        let connectionStateListener;

        async function connectToWorkspaceChat() {
            try {
                setRealtimeStatus("connecting");
                setOnlineMembers([]);
                setTypingUserIds([]);

                pubsubClient = createClient({
                    authUrl: "/api/ably/token",
                });

                connectionStateListener = (stateChange) => {
                    const state = stateChange.current;

                    connectionStateRef.current = state;

                    setRealtimeStatus(
                        state === "connected" ? "connected" : state
                    );

                    if (state !== "connected") {
                        setTypingUserIds([]);
                        setOnlineMembers([]);
                    }
                };

                pubsubClient.connection.on(connectionStateListener);

                connectionStateRef.current =
                    pubsubClient.connection.state;

                chatClient = createChatClient(pubsubClient);
                chatClientRef.current = chatClient;

                // Get active workspace.
                const response = await fetch("/api/workspaces/chat", {
                    cache: "no-store",
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to identify workspace."
                    );
                }

                const workspaceId = String(data.workspaceId || "");

                if (!workspaceId) {
                    throw new Error("No active workspace found.");
                }

                if (cancelled) return;

                setActiveWorkspaceId(workspaceId);

                const roomName =
                    `workspace:${workspaceId}:global-chat`;

                room = await chatClient.rooms.get(roomName, {
                    presence: {
                        enableEvents: true,
                    },
                });


                if (cancelled) return;

                roomRef.current = room;

                // ============================================
                // MESSAGE SUBSCRIPTION
                // ============================================

                messageSubscription = room.messages.subscribe((event) => {
                    if (event.type !== ChatMessageEventType.Created) {
                        return;
                    }

                    fetch("/api/workspaces/chat", {
                        cache: "no-store",
                    })
                        .then(async (res) => {
                            if (!res.ok) {
                                throw new Error(
                                    "Failed to refresh chat messages."
                                );
                            }

                            return res.json();
                        })
                        .then((latestData) => {
                            if (cancelled) return;

                            if (
                                String(latestData.workspaceId) !==
                                workspaceId
                            ) {
                                return;
                            }

                            setMessages((previous) => {
                                const merged = new Map(
                                    previous.map((message) => [
                                        message.id,
                                        message,
                                    ])
                                );

                                for (
                                    const message of
                                    latestData.messages || []
                                ) {
                                    merged.set(message.id, message);
                                }

                                return [...merged.values()]
                                    .sort(
                                        (a, b) =>
                                            new Date(a.createdAt) -
                                            new Date(b.createdAt)
                                    )
                                    .slice(-50);
                            });
                        })
                        .catch((error) => {
                            console.error(
                                "Realtime message refresh error:",
                                error
                            );
                        });
                });

                // ============================================
                // TYPING SUBSCRIPTION
                // ============================================

                typingSubscription = room.typing.subscribe((event) => {
                    const currentTypers = Array.isArray(event.currentTypers)
                        ? event.currentTypers
                        : [];

                    setTypingUserIds(
                        [
                            ...new Set(
                                currentTypers.map((member) =>
                                    String(member.clientId)
                                )
                            ),
                        ].filter(
                            (clientId) =>
                                clientId !== currentUserIdRef.current
                        )
                    );
                });

                // ============================================
                // PRESENCE SUBSCRIPTION
                // Register listener BEFORE attaching the room.
                // ============================================

                presenceSubscription = room.presence.subscribe((event) => {
                    const member = event.member;

                    if (!member) return;

                    const memberKey =
                        member.connectionId || member.clientId;

                    if (event.type === PresenceEventType.Leave) {
                        setOnlineMembers((previous) =>
                            previous.filter(
                                (item) =>
                                    (item.connectionId || item.clientId) !==
                                    memberKey
                            )
                        );

                        return;
                    }

                    if (
                        event.type === PresenceEventType.Enter ||
                        event.type === PresenceEventType.Present ||
                        event.type === PresenceEventType.Update
                    ) {
                        setOnlineMembers((previous) => {
                            const updated = previous.filter(
                                (item) =>
                                    (item.connectionId || item.clientId) !==
                                    memberKey
                            );

                            return [...updated, member];
                        });
                    }
                });

                // ============================================
                // ATTACH ROOM
                // ============================================
                await room.attach();
                if (cancelled) return;


                // ============================================
                // READ RECEIPTS SUBSCRIPTION
                // ============================================

                const receiptsChannelName =
                    `${roomName}:receipts`;

                receiptsChannel =
                    pubsubClient.channels.get(receiptsChannelName);

                receiptListener = (event) => {
                    if (event.name !== "messages.read") return;

                    const { messageIds, readerId } = event.data || {};

                    if (!Array.isArray(messageIds) || !readerId) return;

                    setMessages((previous) =>
                        previous.map((message) =>
                            messageIds.includes(message.id)
                                ? {
                                    ...message,
                                    readBy: [
                                        ...new Set([
                                            ...(message.readBy || []),
                                            String(readerId),
                                        ]),
                                    ],
                                }
                                : message
                        )
                    );
                };

                await receiptsChannel.subscribe(receiptListener);

                if (cancelled) return;

                // ============================================
                // GET EXISTING ONLINE MEMBERS
                // ============================================

                const existingMembers =
                    await room.presence.get();

                if (cancelled) return;

                setOnlineMembers(existingMembers);

                // ============================================
                // ENTER PRESENCE
                // ============================================

                await room.presence.enter();

                presenceEntered = true;

                if (cancelled) return;

                // Refresh list so this connection is included.
                const refreshedMembers =
                    await room.presence.get();

                if (cancelled) return;

                setOnlineMembers(refreshedMembers);

            } catch (error) {
                console.error("Ably connection error:", error);

                if (!cancelled) {
                    setRealtimeStatus("error");
                }
            }
        }

        connectToWorkspaceChat();

        // ============================================
        // CLEANUP
        // ============================================

        return () => {
            cancelled = true;

            messageSubscription?.unsubscribe?.();
            typingSubscription?.unsubscribe?.();
            presenceSubscription?.unsubscribe?.();

            if (receiptsChannel && receiptListener) {
                receiptsChannel.unsubscribe(receiptListener);
            }

            if (room && presenceEntered) {
                room.presence.leave().catch((error) => {
                    console.warn(
                        "Unable to leave chat presence cleanly:",
                        error
                    );
                });
            }

            if (room) {
                room.detach().catch((error) => {
                    console.warn(
                        "Unable to detach chat room cleanly:",
                        error
                    );
                });
            }

            if (pubsubClient) {
                if (connectionStateListener) {
                    pubsubClient.connection.off(
                        connectionStateListener
                    );
                }

                pubsubClient.close();
            }

            connectionStateRef.current = "closed";
            roomRef.current = null;
            chatClientRef.current = null;
        };
    }, []);

    // ============================================
    // SCROLL TO LATEST MESSAGE
    // ============================================

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "auto",
            block: "end",
        });
    }, [messages]);

    // ============================================
    // MARK INCOMING MESSAGES AS READ
    // ============================================

    useEffect(() => {
        if (!currentUserId || messages.length === 0) return;

        const unreadMessages = messages.filter(
            (message) =>
                String(message.senderId) !== currentUserId &&
                !(message.readBy || []).includes(currentUserId)
        );

        if (unreadMessages.length === 0) return;

        const messageIds = unreadMessages.map(
            (message) => message.id
        );

        async function markMessagesAsRead() {
            try {
                const response = await fetch("/api/workspaces/chat", {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ messageIds }),
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Unable to mark messages as read."
                    );
                }

                setMessages((previous) =>
                    previous.map((message) =>
                        data.readMessageIds.includes(message.id)
                            ? {
                                ...message,
                                readBy: [
                                    ...new Set([
                                        ...(message.readBy || []),
                                        currentUserId,
                                    ]),
                                ],
                            }
                            : message
                    )
                );
            } catch (error) {
                console.error("Read receipt error:", error);
            }
        }

        markMessagesAsRead();
    }, [messages, currentUserId]);

    // ============================================
    // SEND MESSAGE
    // ============================================

    async function handleSendMessage(event) {
        event.preventDefault();

        const message = messageInput.trim();

        if (!message || isSending) return;

        setSendError("");
        setRealtimeWarning(false);
        setIsSending(true);

        try {
            const response = await fetch("/api/workspaces/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to send message."
                );
            }

            if (data.chatMessage) {
                setMessages((previous) => {
                    const exists = previous.some(
                        (item) => item.id === data.chatMessage.id
                    );

                    if (exists) return previous;

                    return [...previous, data.chatMessage];
                });
            }

            setMessageInput("");

            if (connectionStateRef.current === "connected") {
                roomRef.current?.typing.stop().catch(() => { });
            }

            setRealtimeWarning(data.realtimePublished === false);

        } catch (error) {
            console.error("Global chat send error:", error);

            setSendError(
                error.message || "Unable to send your message."
            );

        } finally {
            setIsSending(false);
        }
    }

    // ============================================
    // HANDLE MESSAGE INPUT
    // ============================================

    function handleMessageInputChange(event) {
        const value = event.target.value;

        setMessageInput(value);
        setSendError("");

        if (connectionStateRef.current !== "connected") return;

        const room = roomRef.current;

        if (!room) return;

        if (value.trim()) {
            room.typing.keystroke().catch((error) => {
                console.error("Typing indicator error:", error);
            });
        } else {
            room.typing.stop().catch((error) => {
                console.error("Typing stop error:", error);
            });
        }
    }

    // ============================================
    // HANDLE ENTER KEY
    // ============================================

    function handleComposerKeyDown(event) {
        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
        ) {
            event.preventDefault();

            if (messageInput.trim() && !isSending) {
                event.currentTarget.form?.requestSubmit();
            }
        }
    }

    // ============================================
    // PAGE
    // ============================================

    return (
        <main className="flex h-dvh w-full overflow-hidden bg-[#f6f7fb] text-slate-800">

            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                <Sidebar active="chat" />
            </div>

            {/* Mobile Sidebar */}
            <div className="lg:hidden">
                <Sidebarmob active="chat" />
            </div>

            {/* Main Application Area */}
            <section className="ml-[76px] flex min-w-0 flex-1 flex-col overflow-hidden lg:ml-0">

                {/* Top Navigation */}
                <header className="z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 sm:px-7 lg:px-9">

                    <div className="min-w-0">

                        <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span>Workspace</span>
                            <ChevronRight size={13} />
                            <span className="font-medium text-slate-600">
                                Global Chat
                            </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-green-500">
                            <span className="flex items-center gap-2 text-sm text-green-500">
                                <span className="h-2 w-2 rounded-full bg-green-500" />

                                {new Set(
                                    onlineMembers.map((member) =>
                                        String(member.clientId)
                                    )
                                ).size} online
                            </span>
                        </div>

                        <div className="mt-2 w-[min(180px,48vw)] sm:w-52">
                            <WorkspaceSwitcher />
                        </div>

                    </div>

                    <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-500">

                        <MessageCircle
                            size={16}
                            className="text-indigo-500"
                        />

                        <span className="hidden sm:inline">
                            Workspace conversation
                        </span>

                        <span className="sm:hidden">Chat</span>

                    </div>

                </header>

                {/* Chat Content */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-4 sm:px-6 sm:py-5 lg:px-9">

                    <div className="mx-auto flex min-h-0 w-full max-w-[1480px] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.03)]">

                        {/* Chat Header */}
                        <div className="flex min-h-[76px] items-center justify-between gap-3 border-b border-slate-100 px-4 sm:px-6">

                            <div className="flex min-w-0 items-center gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                    <MessageCircle size={20} />
                                </div>

                                <div className="min-w-0">

                                    <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                                        Global Chat
                                    </h1>

                                    <p className="mt-0.5 truncate text-[11px] text-slate-400 sm:text-xs">
                                        Your workspace&apos;s shared conversation
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* Message Timeline */}
                        <div
                            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-7"
                            aria-label="Workspace chat messages"
                            aria-live="polite"
                        >

                            {isLoading ? (

                                <div className="flex h-full flex-col items-center justify-center gap-3">

                                    <LoaderCircle
                                        size={28}
                                        className="animate-spin text-indigo-500"
                                    />

                                    <p className="text-xs text-slate-400">
                                        Loading workspace messages...
                                    </p>

                                </div>

                            ) : pageError ? (

                                <div className="flex h-full flex-col items-center justify-center px-4 text-center">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                                        <AlertCircle size={22} />
                                    </div>

                                    <h2 className="mt-4 text-sm font-bold text-slate-800">
                                        Unable to load chat
                                    </h2>

                                    <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                                        {pageError}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => loadMessages()}
                                        className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        <RefreshCw size={14} />
                                        Try again
                                    </button>

                                </div>

                            ) : messages.length === 0 ? (

                                <div className="flex h-full flex-col items-center justify-center px-5 text-center">

                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                                        <MessageCircle size={28} />
                                    </div>

                                    <h2 className="mt-5 text-base font-bold text-slate-800">
                                        Start the conversation
                                    </h2>

                                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                                        This is your workspace&apos;s shared chat.
                                        Send a message to get everyone talking.
                                    </p>

                                </div>

                            ) : (

                                <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">

                                    {messages.map((message, index) => {

                                        const isOwnMessage =
                                            String(message.senderId) ===
                                            currentUserId;

                                        const previousMessage =
                                            messages[index - 1];

                                        const showDate =
                                            !previousMessage ||
                                            new Date(
                                                previousMessage.createdAt
                                            ).toDateString() !==
                                            new Date(
                                                message.createdAt
                                            ).toDateString();

                                        return (

                                            <div key={message.id}>

                                                {/* Date Separator */}
                                                {showDate && (

                                                    <div className="mb-5 mt-2 flex items-center gap-3">

                                                        <div className="h-px flex-1 bg-slate-100" />

                                                        <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                                                            {formatMessageDay(
                                                                message.createdAt
                                                            )}
                                                        </span>

                                                        <div className="h-px flex-1 bg-slate-100" />

                                                    </div>

                                                )}

                                                {/* Message */}
                                                <div
                                                    className={`flex items-start gap-2.5 sm:gap-3 ${isOwnMessage
                                                        ? "justify-end"
                                                        : ""
                                                        }`}
                                                >

                                                    {!isOwnMessage && (

                                                        <div
                                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-100 bg-indigo-50 text-[10px] font-bold text-indigo-700"
                                                            title={message.senderName}
                                                        >
                                                            {getInitials(
                                                                message.senderName
                                                            )}
                                                        </div>

                                                    )}

                                                    <div
                                                        className={`flex min-w-0 max-w-[85%] flex-col ${isOwnMessage
                                                            ? "items-end"
                                                            : "items-start"
                                                            } sm:max-w-[75%]`}
                                                    >

                                                        <div className="mb-1.5 flex flex-wrap items-center gap-2 px-1">

                                                            <span className="text-[11px] font-bold text-slate-700">
                                                                {isOwnMessage
                                                                    ? "You"
                                                                    : message.senderName ||
                                                                    "Workspace member"}
                                                            </span>

                                                            <span className="text-[10px] text-slate-400">
                                                                {formatMessageTime(
                                                                    message.createdAt
                                                                )}
                                                            </span>

                                                        </div>

                                                        <div
                                                            className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-3 text-sm leading-6 sm:px-4 ${isOwnMessage
                                                                ? "rounded-tr-md bg-indigo-600 text-white"
                                                                : "rounded-tl-md border border-slate-100 bg-slate-50 text-slate-700"
                                                                }`}
                                                        >
                                                            {message.message}
                                                        </div>

                                                        {isOwnMessage &&
                                                            (() => {

                                                                const readers =
                                                                    new Set(
                                                                        (
                                                                            message.readBy ||
                                                                            []
                                                                        ).map(String)
                                                                    );

                                                                readers.delete(
                                                                    currentUserId
                                                                );

                                                                return readers.size > 0 ? (

                                                                    <span className="mt-1 px-1 text-[10px] text-slate-400">
                                                                        {readers.size === 1
                                                                            ? "Seen"
                                                                            : `Seen by ${readers.size}`}
                                                                    </span>

                                                                ) : null;

                                                            })()}

                                                    </div>

                                                    {isOwnMessage && (

                                                        <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white sm:flex">
                                                            {getInitials(
                                                                message.senderName
                                                            )}
                                                        </div>

                                                    )}

                                                </div>

                                            </div>

                                        );
                                    })}

                                    <div ref={messagesEndRef} />

                                </div>

                            )}

                        </div>

                        {/* Message Composer */}
                        <div className="border-t border-slate-100 bg-white p-3 sm:p-5">

                            {typingUserIds.length > 0 && (

                                <div
                                    className="mb-3 flex items-center gap-2 px-1 text-xs text-slate-400"
                                    role="status"
                                >

                                    <span className="flex gap-1">
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:150ms]" />
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:300ms]" />
                                    </span>

                                    {typingUserIds.length === 1
                                        ? "Someone is typing..."
                                        : `${typingUserIds.length} people are typing...`}

                                </div>

                            )}

                            {sendError && (

                                <p
                                    role="alert"
                                    className="mb-2 text-xs font-medium text-rose-600"
                                >
                                    {sendError}
                                </p>

                            )}

                            {realtimeWarning && (

                                <p
                                    role="status"
                                    className="mb-2 text-xs font-medium text-amber-600"
                                >
                                    Your message was saved, but live delivery could not be confirmed.
                                </p>

                            )}

                            <form
                                onSubmit={handleSendMessage}
                                className="rounded-2xl border border-slate-200 bg-slate-50 p-3 transition focus-within:border-indigo-300 focus-within:bg-white sm:p-4"
                            >

                                <textarea
                                    value={messageInput}
                                    onChange={handleMessageInputChange}
                                    onBlur={() => {
                                        if (
                                            connectionStateRef.current ===
                                            "connected"
                                        ) {
                                            roomRef.current?.typing
                                                .stop()
                                                .catch(() => { });
                                        }
                                    }}
                                    onKeyDown={handleComposerKeyDown}
                                    placeholder="Message your workspace..."
                                    aria-label="Message your workspace"
                                    rows={2}
                                    maxLength={MAX_MESSAGE_LENGTH}
                                    disabled={
                                        isLoading || Boolean(pageError)
                                    }
                                    className="max-h-36 min-h-12 w-full resize-y bg-transparent text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
                                />

                                <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3">

                                    <p className="text-[10px] text-slate-400 sm:text-xs">
                                        Enter to send · Shift + Enter for a new line
                                    </p>

                                    <div className="flex shrink-0 items-center gap-3">

                                        <span className="hidden text-[10px] text-slate-400 sm:inline">
                                            {messageInput.length}/{MAX_MESSAGE_LENGTH}
                                        </span>

                                        <button
                                            type="submit"
                                            disabled={
                                                isSending ||
                                                !messageInput.trim() ||
                                                isLoading ||
                                                Boolean(pageError)
                                            }
                                            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                                        >

                                            {isSending ? (

                                                <LoaderCircle
                                                    size={15}
                                                    className="animate-spin"
                                                />

                                            ) : (

                                                <Send size={14} />

                                            )}

                                            <span>
                                                {isSending
                                                    ? "Sending..."
                                                    : "Send"}
                                            </span>

                                        </button>

                                    </div>

                                </div>

                            </form>

                        </div>

                    </div>

                </div>

            </section>

        </main>
    );
}