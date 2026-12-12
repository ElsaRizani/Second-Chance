export default function UniversalForm({ title, fields, initialValues, onSubmit, onClose }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
                <h2 className="text-xl font-bold mb-4 text-[#6B5738]">{title}</h2>

                <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);
                    const data = Object.fromEntries(formData.entries());
                    onSubmit(data);
                }}>
                    <div className="space-y-4">
                        {fields.map((field) => (
                            <div key={field.key}>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {field.label}
                                </label>
                                {field.type === "select" ? (
                                    <select
                                        name={field.key}
                                        defaultValue={initialValues?.[field.key] || ""}
                                        required={field.required !== false}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2"
                                    >
                                        <option value="">Zgjidh...</option>
                                        {field.options?.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        name={field.key}
                                        type={field.type || "text"}
                                        defaultValue={initialValues?.[field.key] || ""}
                                        required={field.required !== false}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2"
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">
                            Anulo
                        </button>
                        <button type="submit" className="bg-[#C8AD7F] text-white px-4 py-2 rounded font-medium hover:bg-[#b59b6f]">
                            Ruaj
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}