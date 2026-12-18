import { ReactNode } from "react";

interface EmptyDbPlaceholderProps {
    title?: string;
    description?: string;
    children?: ReactNode;
}

export function EmptyDbPlaceholder({
    title = "[!] Справочник пуст!",
    description = "Загрузите файл через панель администратора!",
    children,
}: EmptyDbPlaceholderProps) {
    return (
        <div
            className="border-2 h-[85vh] border-[#888] p-8 text-center bg-black/90 shadow-[6px_6px_0px_rgba(255,255,255,0.15)] text-[#f0f0f0] flex gap-10 flex-col items-center justify-center"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            <div>
                <div className="text-[1.25rem] font-bold tracking-wider uppercase mb-2 text-[#ffcc00]">
                    {title}
                </div>
                <div className="text-[1.1rem] text-[#aaa]">
                    {description}
                </div>
            </div>

            {children}
        </div>
    );
}
