import { useState } from "react";

export default function FormModal({ title, fields, initial, onSave, onClose }) {
    const [values, setValues] = useState(() => {
        const init = {};
        fields.forEach((f) => { init[f.key] = initial?.[f.key] || ""; });
        return init;
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(values);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
                <h2 className="text-xl font-bold mb-4 text-[#6B5738]">{title}</h2>

                <div className="space-y-4">
                    {fields.map((field) => (
                        <div key={field.key}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                            {field.options ? (
                                <select
                                    value={values[field.key]}
                                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-[#C8AD7F] outline-none"
                                >
                                    {field.options.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type={field.type || "text"}
                                    value={values[field.key]}
                                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-[#C8AD7F] outline-none"
                                    required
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
    );
}