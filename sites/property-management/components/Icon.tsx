import type { CSSProperties } from "react";
export function Icon({ name, className = "", style }: { name: string; className?: string; style?: CSSProperties }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <><path d="M19 12H5m6-6-6 6 6 6" /></>,
    arrowUp: <><path d="M6 18 18 6M6 6h12v12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    phone: <path d="m8 3-4 1c-2 8 8 18 16 16l1-4-5-3-2 2c-3-1-4-2-5-5l2-2-3-5Z" />,
    building: <><path d="M5 21V4l11-2v19M16 9h4v12M2 21h21M9 6h3M9 10h3M9 14h3M9 18h3" /></>,
    layers: <><path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5" /></>,
    tool: <path d="M14 4a6 6 0 0 0-7 8L2 17l5 5 5-5a6 6 0 0 0 8-7l-4 3-4-4 2-5Z" />,
    home: <><path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7" /></>,
    map: <><path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3V5ZM9 2v17M15 5v17" /></>,
    shield: <><path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z" /><path d="m8 12 3 3 5-6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 2v6M17 2v6M3 11h18M8 15h2M14 15h2" /></>,
    report: <><path d="M5 2h10l4 4v16H5V2ZM14 2v5h5M8 11h8M8 15h8M8 19h5" /></>,
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z" /></>,
    whatsapp: <><path d="M20.5 11.7a8.4 8.4 0 0 1-12.6 7.4L3 20.5l1.4-4.8A8.5 8.5 0 1 1 20.5 11.7Z" /><path d="M8 7.5c-1 3 3 7.1 5.7 7l1.4-1.5-2.3-1.2-.9.7c-1-.4-2.4-1.8-2.7-2.7l.7-.8L8.6 7l-.6.5Z" /></>,
  };
  return <svg className={`icon ${className}`} style={style} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.building}</svg>;
}

