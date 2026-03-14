import { useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'

export default function Modal({ title, open, onClose, children, size = 'md' }) {
    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }
        return () => { document.body.style.overflow = '' }
    }, [open])

    if (!open) return null

    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-lg',
        lg: 'max-w-2xl',
        xl: 'max-w-4xl',
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal panel */}
            <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizeClasses[size] || sizeClasses.md} max-h-[90vh] flex flex-col overflow-hidden`}>
                {/* Top accent bar */}
                <div className="h-1 bg-gradient-to-r from-navy-700 to-primary-600 rounded-t-2xl shrink-0" />

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-academic-100 shrink-0">
                    <h2 className="text-base font-semibold text-academic-900">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-academic-400 hover:text-academic-700 hover:bg-academic-100 transition-colors"
                    >
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    )
}
