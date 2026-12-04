"use client";

import { useProfile } from "@/context/ProfileContext";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

interface ResendVerificationProps {
    text: string;
    linkText: string;
    sendEmailAction: () => Promise<void>; // Pass the server action as a prop
}

const ResendVerification: React.FC<ResendVerificationProps> = ({ text, linkText, sendEmailAction, }) => {
    const t = useTranslations('EmailVerifiedPage')
    const { profile } = useProfile();
    const [isCooldown, setIsCooldown] = useState(false);
    const [cooldownTimer, setCooldownTimer] = useState(30); // 30 seconds cooldown

    const handleResend = async () => {

        try {
            const userEmail = profile?.email ?? "";
            if (userEmail) {
                await sendEmailAction();
                setIsCooldown(true);

                // Start the cooldown
                let timer = 30;
                setCooldownTimer(timer);
                const interval = setInterval(() => {
                    timer -= 1;
                    setCooldownTimer(timer);

                    if (timer <= 0) {
                        clearInterval(interval);
                        setIsCooldown(false);
                    }
                }, 1000);
            }
        } catch (error) {
            console.error("Failed to send verification email:", error);
        }
    };

    return (
        <span>
            {isCooldown ? t('verifyEmail') : text}{' '}
            <button type="button" onClick={handleResend} disabled={isCooldown} className={`links inline ${isCooldown ? "text-gray-400 cursor-not-allowed" : ""}`}>
                {isCooldown ? `${t('resendIn')} ${cooldownTimer}s` : linkText}
            </button>
        </span>
    );
};

export default ResendVerification;
