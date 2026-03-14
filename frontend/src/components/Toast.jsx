import { useEffect } from 'react'
import { CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline'

const config = {
    success: {
        bg:    'bg-white border-emerald-400',
        icon:  'text-emerald-500',
        bar:   'bg-emerald-500',
        Icon:  CheckCircleIcon,
    },
    error: {
        bg:    'bg-white border-red-400',
        icon:  'text-red-500',
        bar:   'bg-red-500',
        Icon:  ExclamationCircleIcon,
    },
    info: {
        bg:    'bg-white border-blue-400',
        icon:  'text-blue-500',
        bar:   'bg-blue-500',
        Icon:  InformationCircleIcon,
    },
}

export default function Toast({ message, type = 'success', onClose }) {
    const c = config[type] || config.info

    useEffect(() => {
        const t = setTimeout(onClose, 4000)
        return () => clearTimeout(t)
    }, [onClose])

    return (
        <div className={`fixed top-5 right-5 z-[9999] flex items-stretch shadow-card-lg rounded-xl border overflow-hidden max-w-sm ${c.bg} animate-slide-in`}>
            {/* Left colored bar */}
            <div className={`w-1 shrink-0 ${c.bar}`} />
            <div className="flex items-center gap-3 px-4 py-3 flex-1">
                <c.Icon className={`w-5 h-5 shrink-0 ${c.icon}`} />
                <p className="text-sm font-medium text-academic-800 flex-1">{message}</p>
                <button
                    onClick={onClose}
                    className="p-1 rounded text-academic-400 hover:text-academic-700 hover:bg-academic-100 transition-colors shrink-0"
                >
                    <XMarkIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
