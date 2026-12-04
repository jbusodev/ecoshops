import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import shave from "shave";

type TextTruncatorProps = {
  text?: string;
  maxHeight: number; // Max height for truncation
};

const TextTruncator: React.FC<TextTruncatorProps> = ({ text = '', maxHeight }) => {
  const t = useTranslations('Truncator');
  const textRef = useRef<HTMLDivElement | null>(null);
  const [isTruncated, setIsTruncated] = useState(true);
  const [shouldShowButton, setShouldShowButton] = useState(false);



  useEffect(() => {
    if (textRef.current) {
      const textHeight = textRef.current.scrollHeight;
      if (textHeight > maxHeight) {
        setShouldShowButton(true);
        if (isTruncated) {
          shave(textRef.current, maxHeight); // Apply truncation
        } else {
          textRef.current.style.height = ""; // Reset to full height
        }
      }
    }
  }, [text, maxHeight, isTruncated]);


  const toggleTruncation = () => {
    if (textRef.current) {
      if (isTruncated) {
        // Remove truncation
        textRef.current.textContent = text;
      } else {
        // Reapply truncation
        shave(textRef.current, maxHeight);
      }
      setIsTruncated(!isTruncated);
    }
  };

  return (
    <div className="pb-3">
      <p ref={textRef} className="text-truncator">
        {text}
      </p>
      {shouldShowButton ? <button
        onClick={toggleTruncation}
        className="links hover:underline inline"
      >
        {isTruncated ? t('readMore') : t('showLess')}
      </button> : null}
    </div>
  );
};

export default TextTruncator;
