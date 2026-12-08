import { cn } from "@/lib/utils";

export function GeminiSparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="geminiSparkGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12.6 7.4 16.6 11.4 22 12C16.6 12.6 12.6 16.6 12 22C11.4 16.6 7.4 12.6 2 12C7.4 11.4 11.4 7.4 12 2Z"
        fill="url(#geminiSparkGrad)"
      />
    </svg>
  );
}

export function OpenAIIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="#10B981" strokeWidth="1.8" />
      <path
        d="M12 4.5V19.5M5.5 8.2L18.5 15.8M18.5 8.2L5.5 15.8"
        stroke="#10B981"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GroqBoltIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <path
        d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
        fill="#F97316"
        stroke="#EA580C"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AnthropicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <path
        d="M8.5 19L12 5L15.5 19M9.8 14.5H14.2"
        stroke="#8B5CF6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleDriveIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <path d="M8.5 4H15.5L21 13.5H14L8.5 4Z" fill="#F59E0B" />
      <path d="M3 13.5L8.5 4L12 10L6.5 19.5L3 13.5Z" fill="#10B981" />
      <path d="M6.5 19.5L10 13.5H21L17.5 19.5H6.5Z" fill="#0EA5E9" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <path
        d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.65-1.22A9 9 0 1 0 12 3Z"
        fill="#22C55E"
      />
      <path
        d="M9.4 8.8c-.2-.45-.42-.46-.62-.47h-.53c-.18 0-.48.07-.73.34-.25.27-.96.94-.96 2.29s.98 2.65 1.12 2.84c.14.18 1.9 3.04 4.68 4.14 2.31.91 2.78.73 3.28.68.5-.05 1.62-.66 1.85-1.3.23-.64.23-1.19.16-1.3-.07-.11-.25-.18-.52-.31-.27-.14-1.62-.8-1.87-.89-.25-.09-.43-.14-.62.14-.18.27-.71.89-.87 1.07-.16.18-.32.21-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.6-1.48-.84-2.01Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#0EA5E9" />
      <path
        d="M16.9 8.1 6.7 12.1c-.7.28-.69.67-.13.84l2.62.82 6.06-3.82c.29-.18.55-.08.33.11l-4.91 4.43-.19 2.74c.28 0 .4-.13.55-.27l1.32-1.28 2.75 2.03c.51.28.87.14 1-.47l1.81-8.53c.18-.74-.28-1.08-.91-.8Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#2563EB" />
      <circle cx="8" cy="8.5" r="1.2" fill="#FFFFFF" />
      <path
        d="M7 11v6M11 17v-6m0 2c0-1.3 1-2.2 2.3-2.2 1.4 0 2.2.9 2.2 2.4V17"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function XSocialIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#18181B" />
      <path
        d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
