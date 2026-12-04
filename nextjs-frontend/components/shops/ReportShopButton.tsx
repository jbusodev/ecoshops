'use client'
import { TriangleAlertIcon } from 'lucide-react'

interface ReportButtonProps {
    onShow: React.Dispatch<React.SetStateAction<boolean>>,
    className?: string;
}

export function ReportButton({ onShow, ...props }: ReportButtonProps) {
    return (
        <div className={`flex items-center z-10 transition-all ${props.className}`}>
            <button
                onClick={() => onShow(true)}
                className={`flex items-center rounded-full bg-red-400`}>
                <TriangleAlertIcon className="w-5 h-5 text-background" strokeWidth={3} />
            </button>
        </div>
    )
}