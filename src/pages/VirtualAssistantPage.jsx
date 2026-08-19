import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import {
    ArrowLeft,
    Bot,
    Sparkles,
    ArrowUp,
    Cpu,
    Command,
    Loader2,
    MessageCircle,
    Circle
} from 'lucide-react'

// --- LOGIC IMPORT (DO NOT CHANGE) ---
import { request } from "../utils/groq"


// ============================================================
// AMBIENT BACKGROUND
// ============================================================

const AmbientBackground = ({ state }) => {
    const isActive = state === 'listening' || state === 'speaking'

    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none bg-[#f5f5f2]">

            {/* Base light */}
            <div className="absolute inset-0 bg-[#f5f5f2]" />

            {/* Large ambient light */}
            <motion.div
                animate={{
                    scale: isActive ? 1.15 : 1,
                    opacity: isActive ? 0.75 : 0.55,
                }}
                transition={{
                    duration: 1.4,
                    ease: 'easeOut'
                }}
                className="
                    absolute
                    -top-[20%]
                    left-1/2
                    -translate-x-1/2
                    w-[420px]
                    h-[420px]
                    sm:w-[600px]
                    sm:h-[600px]
                    md:w-[800px]
                    md:h-[800px]
                    rounded-full
                    bg-blue-200/30
                    blur-[100px]
                    sm:blur-[140px]
                    md:blur-[180px]
                "
            />

            {/* Left ambient */}
            <motion.div
                animate={{
                    x: isActive ? 25 : 0,
                    y: isActive ? -15 : 0,
                }}
                transition={{ duration: 1.8 }}
                className="
                    absolute
                    top-[20%]
                    -left-[15%]
                    sm:-left-[10%]
                    w-[260px]
                    h-[260px]
                    sm:w-[380px]
                    sm:h-[380px]
                    rounded-full
                    bg-indigo-200/20
                    blur-[90px]
                    sm:blur-[120px]
                "
            />

            {/* Right ambient */}
            <motion.div
                animate={{
                    x: isActive ? -20 : 0,
                    y: isActive ? 15 : 0,
                }}
                transition={{ duration: 2 }}
                className="
                    absolute
                    top-[35%]
                    -right-[15%]
                    sm:-right-[10%]
                    w-[280px]
                    h-[280px]
                    sm:w-[420px]
                    sm:h-[420px]
                    rounded-full
                    bg-sky-200/20
                    blur-[100px]
                    sm:blur-[130px]
                "
            />

            {/* Bottom ambient */}
            <div className="
                absolute
                -bottom-[20%]
                left-1/2
                -translate-x-1/2
                w-[500px]
                h-[300px]
                sm:w-[800px]
                sm:h-[400px]
                rounded-full
                bg-white/80
                blur-[100px]
                sm:blur-[140px]
            " />

            {/* Very subtle grid */}
            <div
                className="
                    absolute
                    inset-0
                    opacity-[0.025]
                "
                style={{
                    backgroundImage: `
                        linear-gradient(rgba(0,0,0,1) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0,0,0,1) 1px, transparent 1px)
                    `,
                    backgroundSize: '42px 42px'
                }}
            />

            {/* Bottom fade */}
            <div className="
                absolute
                inset-0
                bg-gradient-to-b
                from-transparent
                via-transparent
                to-[#f5f5f2]
            " />
        </div>
    )
}


// ============================================================
// LOADING SCREEN
// ============================================================

const LoadingScreen = () => {
    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
                duration: 0.6,
                ease: 'easeInOut'
            }}
            className="
                fixed
                inset-0
                z-[100]
                bg-[#f5f5f2]
                flex
                items-center
                justify-center
            "
        >
            <div className="flex flex-col items-center">

                <motion.div
                    animate={{
                        scale: [1, 1.04, 1],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }}
                    className="
                        relative
                        w-16
                        h-16
                        sm:w-20
                        sm:h-20
                        rounded-[24px]
                        bg-white
                        border
                        border-zinc-200/70
                        shadow-[0_20px_60px_rgba(0,0,0,0.08)]
                        flex
                        items-center
                        justify-center
                    "
                >
                    <div className="
                        absolute
                        inset-2
                        rounded-[18px]
                        bg-blue-50"
                    />

                    <Cpu
                        size={26}
                        className="
                            relative
                            text-blue-600
                        "
                    />
                </motion.div>

                <div className="
                    mt-5
                    flex
                    items-center
                    gap-2
                    text-[10px]
                    sm:text-xs
                    uppercase
                    tracking-[0.18em]
                    text-zinc-400
                    font-semibold
                ">
                    <Loader2
                        size={12}
                        className="animate-spin"
                    />
                    Initializing Assistant
                </div>
            </div>
        </motion.div>
    )
}


// ============================================================
// HEADER
// ============================================================

const Header = () => {
    return (
        <header className="
            fixed
            top-0
            left-0
            w-full
            z-50
            px-3
            sm:px-5
            md:px-8
            pt-3
            sm:pt-4
            md:pt-5
        ">
            <div className="
                max-w-5xl
                mx-auto
                bg-white/75
                backdrop-blur-2xl
                border
                border-white/80
                shadow-[0_12px_40px_rgba(0,0,0,0.055)]
                rounded-[22px]
                sm:rounded-[26px]
                px-2
                sm:px-3
                py-2
                flex
                items-center
                justify-between
            ">

                {/* Back */}
                <Link
                    to="/"
                    className="
                        group
                        flex
                        items-center
                        gap-2
                        min-w-0
                    "
                >
                    <div className="
                        w-9
                        h-9
                        sm:w-10
                        sm:h-10
                        shrink-0
                        rounded-[15px]
                        bg-zinc-100/80
                        border
                        border-zinc-200/60
                        flex
                        items-center
                        justify-center
                        text-zinc-500
                        group-hover:bg-zinc-900
                        group-hover:text-white
                        transition-all
                        duration-300
                    ">
                        <ArrowLeft
                            size={16}
                            strokeWidth={1.8}
                        />
                    </div>

                    <span className="
                        hidden
                        xs:inline
                        sm:inline
                        text-xs
                        sm:text-sm
                        font-medium
                        text-zinc-600
                        group-hover:text-zinc-900
                        transition-colors
                    ">
                        Back
                    </span>
                </Link>


                {/* Center brand */}
                <div className="
                    absolute
                    left-1/2
                    -translate-x-1/2
                    flex
                    items-center
                    gap-2
                ">
                    <div className="
                        relative
                        w-2
                        h-2
                    ">
                        <span className="
                            absolute
                            inset-0
                            rounded-full
                            bg-emerald-500
                            animate-ping
                            opacity-30"
                        />

                        <span className="
                            absolute
                            inset-0
                            rounded-full
                            bg-emerald-500
                        " />
                    </div>

                    <span className="
                        text-[9px]
                        sm:text-[10px]
                        md:text-xs
                        font-bold
                        uppercase
                        tracking-[0.12em]
                        sm:tracking-[0.16em]
                        text-zinc-500
                        whitespace-nowrap
                    ">
                        Tasik.AI
                    </span>
                </div>


                {/* Right status */}
                <div className="
                    flex
                    items-center
                    gap-2
                    px-2
                    sm:px-3
                    h-9
                    sm:h-10
                    rounded-[15px]
                    bg-zinc-50/80
                    border
                    border-zinc-200/50
                ">
                    <Sparkles
                        size={14}
                        className="text-blue-500"
                    />

                    <span className="
                        hidden
                        sm:block
                        text-[10px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-zinc-400
                    ">
                        Neural v2
                    </span>
                </div>
            </div>
        </header>
    )
}


// ============================================================
// EMPTY STATE
// ============================================================

const EmptyState = ({ setInputValue }) => {

    const suggestions = [
        'Layanan KTP',
        'Info Cuaca',
        'Wisata Kuliner',
        'Pengaduan'
    ]

    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 18
            }}
            animate={{
                opacity: 1,
                y: 0
            }}
            exit={{
                opacity: 0,
                y: -10,
                scale: 0.98
            }}
            transition={{
                duration: 0.6,
                ease: 'easeOut'
            }}
            className="
                absolute
                inset-0
                z-10
                flex
                items-center
                justify-center
                px-4
                sm:px-6
                pt-20
                sm:pt-24
            "
        >

            <div className="
                w-full
                max-w-2xl
                text-center
            ">

                {/* Eyebrow */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.1,
                        duration: 0.5
                    }}
                    className="
                        inline-flex
                        items-center
                        gap-2
                        px-3
                        py-1.5
                        rounded-full
                        bg-white/70
                        backdrop-blur-xl
                        border
                        border-white
                        shadow-sm
                        mb-5
                    "
                >
                    <Sparkles
                        size={12}
                        className="text-blue-500"
                    />

                    <span className="
                        text-[9px]
                        sm:text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.14em]
                        text-zinc-500
                    ">
                        AI Assistant Ready
                    </span>
                </motion.div>


                {/* Heading */}
                <h1 className="
                    text-[2.15rem]
                    leading-[1.05]
                    sm:text-5xl
                    md:text-6xl
                    lg:text-[4.25rem]
                    font-semibold
                    tracking-[-0.045em]
                    text-zinc-900
                ">
                    How can I help you
                    <br />
                    <span className="text-zinc-400">
                        in Tasikmalaya?
                    </span>
                </h1>


                {/* Description */}
                <p className="
                    mt-5
                    sm:mt-6
                    max-w-md
                    mx-auto
                    text-xs
                    sm:text-sm
                    md:text-base
                    leading-6
                    text-zinc-500
                ">
                    Ask about municipal services, local information,
                    public facilities, or anything about Tasikmalaya.
                </p>


                {/* Suggestions */}
                <div className="
                    mt-7
                    sm:mt-9
                    grid
                    grid-cols-2
                    gap-2
                    sm:gap-3
                    max-w-lg
                    mx-auto
                ">
                    {suggestions.map((tag, index) => (
                        <motion.button
                            key={tag}
                            initial={{
                                opacity: 0,
                                y: 10
                            }}
                            animate={{
                                opacity: 1,
                                y: 0
                            }}
                            transition={{
                                delay: 0.2 + index * 0.06
                            }}
                            onClick={() => setInputValue(tag)}
                            className="
                                group
                                min-w-0
                                flex
                                items-center
                                gap-2.5
                                text-left
                                px-3
                                sm:px-4
                                py-3
                                sm:py-3.5
                                rounded-[17px]
                                sm:rounded-[19px]
                                bg-white/70
                                backdrop-blur-xl
                                border
                                border-white
                                shadow-[0_8px_30px_rgba(0,0,0,0.035)]
                                hover:bg-white
                                hover:border-blue-200
                                hover:shadow-[0_12px_35px_rgba(59,130,246,0.08)]
                                transition-all
                                duration-300
                            "
                        >
                            <div className="
                                w-7
                                h-7
                                sm:w-8
                                sm:h-8
                                shrink-0
                                rounded-[10px]
                                bg-zinc-100
                                group-hover:bg-blue-50
                                flex
                                items-center
                                justify-center
                                transition-colors
                            ">
                                <Command
                                    size={13}
                                    className="
                                        text-zinc-400
                                        group-hover:text-blue-500
                                    "
                                />
                            </div>

                            <span className="
                                min-w-0
                                truncate
                                text-[11px]
                                sm:text-xs
                                md:text-sm
                                font-medium
                                text-zinc-600
                                group-hover:text-zinc-900
                                transition-colors
                            ">
                                {tag}
                            </span>
                        </motion.button>
                    ))}
                </div>

            </div>
        </motion.div>
    )
}


// ============================================================
// MESSAGE BUBBLE
// ============================================================

const MessageBubble = ({ msg }) => {

    const isUser = msg.role === 'user'

    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 12
            }}
            animate={{
                opacity: 1,
                y: 0
            }}
            transition={{
                duration: 0.35
            }}
            className={`
                flex
                w-full
                mb-5
                sm:mb-6
                md:mb-7
                ${isUser ? 'justify-end' : 'justify-start'}
            `}
        >

            <div className={`
                flex
                flex-col
                min-w-0
                max-w-[92%]
                sm:max-w-[88%]
                md:max-w-[78%]
                ${isUser ? 'items-end' : 'items-start'}
            `}>

                {/* Message */}
                <div
                    className={`
                        relative
                        px-4
                        py-3.5
                        sm:px-5
                        sm:py-4
                        md:px-6
                        md:py-5
                        rounded-[22px]
                        sm:rounded-[25px]
                        text-[13px]
                        sm:text-[14px]
                        md:text-[15px]
                        leading-6
                        md:leading-7
                        border
                        shadow-[0_8px_30px_rgba(0,0,0,0.035)]
                        overflow-hidden
                        ${isUser
                            ? `
                                    bg-zinc-900
                                    text-white
                                    border-zinc-800
                                    rounded-tr-[7px]
                                `
                            : `
                                    bg-white/85
                                    backdrop-blur-xl
                                    text-zinc-700
                                    border-white
                                    rounded-tl-[7px]
                                `
                        }
                    `}
                >

                    {!isUser && (
                        <div className="
                            flex
                            items-center
                            gap-2
                            mb-3
                            pb-3
                            border-b
                            border-zinc-100
                        ">
                            <div className="
                                w-6
                                h-6
                                rounded-[8px]
                                bg-blue-50
                                flex
                                items-center
                                justify-center
                            ">
                                <Bot
                                    size={13}
                                    className="text-blue-600"
                                />
                            </div>

                            <span className="
                                text-[9px]
                                font-bold
                                uppercase
                                tracking-[0.12em]
                                text-zinc-400
                            ">
                                Tasik.AI
                            </span>
                        </div>
                    )}

                    <ReactMarkdown
                        components={{
                            p: ({ node, ...props }) => <p className="mb-3 md:mb-4 last:mb-0 break-words" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-4 md:pl-5 mb-3 md:mb-4 space-y-2 marker:text-zinc-400" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal pl-4 md:pl-5 mb-3 md:mb-4 space-y-2 marker:text-zinc-500 font-medium" {...props} />,
                            li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                            strong: ({ node, ...props }) => <span className={`font-bold ${isUser ? 'text-white' : 'text-zinc-900'}`} {...props} />,
                            h1: ({ node, ...props }) => <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-3 mt-3 md:mt-4" {...props} />,
                            h2: ({ node, ...props }) => <h2 className="text-base md:text-lg font-bold mb-2 md:mb-3 mt-3 md:mt-4" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-sm md:text-base font-bold mb-2 mt-3" {...props} />,
                            code: ({ node, inline, ...props }) => (
                                inline
                                    ? <code className={`px-1.5 py-0.5 rounded-md text-xs font-mono break-all ${isUser ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-800 border border-zinc-200'}`} {...props} />
                                    : <div className="overflow-x-auto my-4 rounded-lg bg-zinc-900 p-3 md:p-4 text-zinc-100 text-xs font-mono w-full"><code {...props} /></div>
                            ),
                            blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-zinc-200 pl-4 italic text-zinc-500 my-4 text-sm" {...props} />,
                        }}
                    >
                        {msg.text}
                    </ReactMarkdown>

                </div>


                {/* Time */}
                <span className="
                    text-[9px]
                    sm:text-[10px]
                    text-zinc-400
                    font-medium
                    mt-1.5
                    px-1
                    select-none
                ">
                    {new Date(msg.id).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </span>

            </div>
        </motion.div>
    )
}


// ============================================================
// TYPING INDICATOR
// ============================================================

const TypingIndicator = () => {

    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 8
            }}
            animate={{
                opacity: 1,
                y: 0
            }}
            className="
                flex
                justify-start
                w-full
                mb-7
            "
        >

            <div className="
                flex
                items-center
                gap-3
            ">

                <div className="
                    w-8
                    h-8
                    rounded-[11px]
                    bg-white
                    border
                    border-zinc-200
                    shadow-sm
                    flex
                    items-center
                    justify-center
                ">
                    <Bot
                        size={14}
                        className="text-blue-500"
                    />
                </div>

                <div className="
                    flex
                    items-center
                    gap-1.5
                    px-4
                    py-3.5
                    rounded-[19px]
                    rounded-tl-[7px]
                    bg-white
                    border
                    border-zinc-100
                    shadow-sm
                ">
                    <span className="
                        w-1.5
                        h-1.5
                        rounded-full
                        bg-zinc-300
                        animate-bounce
                        [animation-delay:-0.3s]"
                    />

                    <span className="
                        w-1.5
                        h-1.5
                        rounded-full
                        bg-zinc-300
                        animate-bounce
                        [animation-delay:-0.15s]"
                    />

                    <span className="
                        w-1.5
                        h-1.5
                        rounded-full
                        bg-zinc-300
                        animate-bounce"
                    />
                </div>

            </div>

        </motion.div>
    )
}


// ============================================================
// CHAT INPUT
// ============================================================

const ChatInput = ({
    inputValue,
    setInputValue,
    loading,
    handleSubmit
}) => {

    return (
        <div className="
            fixed
            bottom-0
            left-0
            w-full
            z-30
            px-3
            sm:px-5
            md:px-6
            pb-3
            sm:pb-5
            md:pb-6
            pt-8
            bg-gradient-to-t
            from-[#f5f5f2]
            via-[#f5f5f2]/95
            to-transparent
            pointer-events-none
        ">

            <div className="
                max-w-3xl
                mx-auto
                pointer-events-auto
            ">

                <form
                    onSubmit={handleSubmit}
                    className="relative"
                >

                    {/* Ambient glow */}
                    <div className="
                        absolute
                        -inset-[1px]
                        rounded-[25px]
                        sm:rounded-[29px]
                        bg-gradient-to-r
                        from-blue-100
                        via-white
                        to-blue-50
                        blur-md
                        opacity-70
                    " />

                    <div className="
                        relative
                        flex
                        items-center
                        gap-2
                        bg-white/90
                        backdrop-blur-2xl
                        border
                        border-white
                        rounded-[24px]
                        sm:rounded-[28px]
                        p-1.5
                        sm:p-2
                        shadow-[0_18px_60px_rgba(0,0,0,0.10)]
                    ">

                        {/* Bot icon */}
                        <div className="
                            w-10
                            h-10
                            sm:w-11
                            sm:h-11
                            shrink-0
                            rounded-[15px]
                            bg-zinc-100/80
                            flex
                            items-center
                            justify-center
                        ">
                            {loading ? (
                                <Cpu
                                    size={17}
                                    className="
                                        text-blue-500
                                        animate-spin
                                    "
                                />
                            ) : (
                                <Bot
                                    size={18}
                                    className="text-zinc-400"
                                />
                            )}
                        </div>


                        {/* Input */}
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) =>
                                setInputValue(e.target.value)
                            }
                            placeholder="Ask about Tasikmalaya..."
                            className="
                                flex-1
                                min-w-0
                                bg-transparent
                                border-none
                                outline-none
                                text-zinc-900
                                placeholder:text-zinc-400
                                h-10
                                sm:h-11
                                text-xs
                                sm:text-sm
                                md:text-base
                                font-medium
                            "
                            disabled={loading}
                        />


                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !inputValue.trim()
                            }
                            className="
                                w-10
                                h-10
                                sm:w-11
                                sm:h-11
                                shrink-0
                                rounded-[15px]
                                bg-zinc-900
                                text-white
                                flex
                                items-center
                                justify-center
                                hover:bg-blue-600
                                disabled:bg-zinc-200
                                disabled:text-zinc-400
                                disabled:cursor-not-allowed
                                transition-all
                                duration-300
                            "
                        >
                            <ArrowUp
                                size={17}
                                strokeWidth={2.5}
                            />
                        </button>

                    </div>

                </form>


                <p className="
                    text-center
                    text-[8px]
                    sm:text-[9px]
                    md:text-[10px]
                    text-zinc-400
                    mt-2
                    sm:mt-2.5
                    font-medium
                ">
                    Tasik.AI can make mistakes. Check important information.
                </p>

            </div>
        </div>
    )
}


// ============================================================
// CHAT UI
// ============================================================

const ChatUI = ({
    messages,
    loading,
    onSendMessage,
    hasStarted
}) => {

    const [inputValue, setInputValue] = useState('')
    const messagesEndRef = useRef(null)

    useEffect(() => {

        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth'
        })

    }, [messages, loading])


    const handleSubmit = (e) => {

        if (e) {
            e.preventDefault()
        }

        if (!inputValue.trim()) {
            return
        }

        onSendMessage(inputValue)

        setInputValue('')
    }


    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: 0.5
            }}
            className="
                relative
                z-20
                flex
                flex-col
                h-screen
                w-full
                font-sans
            "
        >

            <Header />


            {/* Empty */}
            <AnimatePresence mode="wait">
                {!hasStarted && (
                    <EmptyState
                        setInputValue={setInputValue}
                    />
                )}
            </AnimatePresence>


            {/* Messages */}
            <div
                className={`
                    flex-1
                    overflow-y-auto
                    w-full
                    pt-[88px]
                    sm:pt-[100px]
                    md:pt-[112px]
                    pb-[125px]
                    sm:pb-[135px]
                    md:pb-[145px]
                    transition-all
                    duration-500

                    ${hasStarted
                        ? 'opacity-100'
                        : 'opacity-0 pointer-events-none'
                    }

                    [scrollbar-width:thin]
                    [scrollbar-color:rgba(161,161,170,0.25)_transparent]
                `}
            >

                <div className="
                    max-w-3xl
                    mx-auto
                    px-3
                    sm:px-5
                    md:px-6
                ">

                    {messages.map((msg) => (
                        <MessageBubble
                            key={msg.id}
                            msg={msg}
                        />
                    ))}


                    {loading && (
                        <TypingIndicator />
                    )}


                    <div ref={messagesEndRef} />

                </div>

            </div>


            {/* Input */}
            <ChatInput
                inputValue={inputValue}
                setInputValue={setInputValue}
                loading={loading}
                handleSubmit={handleSubmit}
            />

        </motion.div>
    )
}


// ============================================================
// MAIN PAGE
// ============================================================

export default function VirtualAssistantPage() {

    const [messages, setMessages] = useState([])
    const [orbState, setOrbState] = useState('idle')
    const [loading, setLoading] = useState(false)


    const handleSendMessage = async (text) => {

        const userMsg = {
            id: Date.now(),
            role: 'user',
            text: text
        }

        setMessages(prev => [
            ...prev,
            userMsg
        ])

        setLoading(true)
        setOrbState('listening')


        try {

            const historyForAI = [
                ...messages,
                userMsg
            ].map(m => ({
                role:
                    m.role === 'ai'
                        ? 'assistant'
                        : 'user',
                content: m.text
            }))


            const reply = await request(
                historyForAI
            )


            const aiMsg = {
                id: Date.now() + 1,
                role: 'ai',
                text: reply
            }


            setMessages(prev => [
                ...prev,
                aiMsg
            ])

        } catch (error) {

            console.error(
                'Error System:',
                error
            )

            setMessages(prev => [
                ...prev,
                {
                    id: Date.now(),
                    role: 'ai',
                    text: 'Maaf, terjadi kesalahan pada sistem.'
                }
            ])

        } finally {

            setLoading(false)
            setOrbState('idle')

        }
    }


    return (
        <div className="
            w-full
            h-[100dvh]
            min-h-screen
            relative
            overflow-hidden
            bg-[#f5f5f2]
            text-zinc-900
            selection:bg-blue-100
            selection:text-blue-900
        ">

            {/* Ambient lighting */}
            <AmbientBackground
                state={orbState}
            />


            {/* Chat */}
            <ChatUI
                messages={messages}
                loading={loading}
                onSendMessage={handleSendMessage}
                hasStarted={messages.length > 0}
            />

        </div>
    )
}