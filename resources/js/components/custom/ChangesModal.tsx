interface ChangeModalProps {
    handleCancel: () => void;
    handleSave: (e: React.FormEvent<Element>) => void;
    processing: boolean;
}

export const ChangesModal = ({ handleCancel, handleSave, processing }: ChangeModalProps) => {
    return (
        <div
            className="fixed bottom-6 left-6 z-50 bg-[#222] text-white border-2 border-white p-4 shadow-[6px_6px_0px_rgba(0,0,0,0.6)] flex flex-col gap-3"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            <div className="text-[0.95rem] tracking-wide text-[#ccc]">
                [!] ИЗМЕНЕНИЯ НЕ СОХРАНЕНЫ
            </div>
            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={handleCancel}
                    className="bg-[#555] hover:bg-[#667] text-white px-4 py-2 text-[1rem] border border-white transition-colors cursor-pointer"
                >
                    Отмена
                </button>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={processing}
                    className="bg-white hover:bg-[#e0e0e0] text-black font-bold px-4 py-2 text-[1rem] border border-white transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                    {processing ? 'Сохранение...' : 'Сохранить'}
                </button>
            </div>
        </div>
    );
}