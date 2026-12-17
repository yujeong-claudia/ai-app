import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: "primary" | "secondary" | "subtle";
  className?: string;
}

export async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error("COPY_FAILED");
  }
}

export function CopyButton({
  text,
  label = "복사",
  copiedLabel = "복사됨",
  variant = "subtle",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await copyToClipboard(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if user cancels browser permission
    }
  };

  const baseStyles =
    "inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]";

  const variantStyles = copied
    ? "bg-emerald-600 text-white border border-emerald-600"
    : variant === "primary"
      ? "bg-[#0284C7] text-white hover:bg-[#0369A1] border border-[#0284C7]"
      : variant === "secondary"
        ? "bg-sky-50 text-[#0369A1] hover:bg-sky-100 border border-sky-200"
        : "bg-white text-[#375573] hover:bg-sky-50 hover:text-[#0369A1] border border-sky-200/90";

  const sizeStyles =
    variant === "subtle"
      ? "min-h-[38px] rounded-lg px-3 py-1.5 text-sm"
      : "min-h-[44px] rounded-xl px-4 py-2 text-sm sm:text-base";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`${label} 클립보드에 복사`}
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
