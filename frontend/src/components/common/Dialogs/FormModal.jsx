import { useState } from "react";

export default function FormModal({
    title,
    subtitle,
    notice,
    fields,
    initial,
    onSave,
    onClose,
    submitLabel = "Ruaj",
    children,
}) {
    const [values, setValues] = useState(() => {
        const init = {};
        fields.forEach((f) => {
            init[f.key] = initial?.[f.key] ?? "";
        });
        return init;
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(values);
    };

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
            onClick={onClose}
        >
            <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="bg-white p-6 rounded-2xl w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto"
            >
                <h2 className="text-xl font-bold mb-1 text-[#6B5738]">{title}</h2>
                {subtitle && (
                    <p className="text-xs text-gray-500 mb-3">{subtitle}</p>
                )}
                {notice && (
                    <p className="text-xs text-[#6B5738] bg-[#FAF7F1] rounded-lg px-3 py-2 mb-4">
                        {notice}
                    </p>
                )}

                <div className="space-y-3">
                    {fields.map((field) => (
                        <div key={field.key}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {field.label}{" "}
                                {field.optional && (
                                    <span className="font-normal text-gray-400">
                                        (opsionale)
                                    </span>
                                )}
                            </label>

                            {field.options ? (
                                <select
                                    value={values[field.key]}
                                    onChange={(e) =>
                                        setValues({ ...values, [field.key]: e.target.value })
                                    }
                                    required={field.required !== false}
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-[#C8AD7F] outline-none"
                                >
                                    {field.options.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            ) : field.textarea ? (
                                <textarea
                                    rows={field.rows || 3}
                                    value={values[field.key]}
                                    placeholder={field.placeholder}
                                    onChange={(e) =>
                                        setValues({ ...values, [field.key]: e.target.value })
                                    }
                                    required={field.required !== false}
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-[#C8AD7F] outline-none resize-none"
                                />
                            ) : (
                                <input
                                    type={field.type || "text"}
                                    value={values[field.key]}
                                    placeholder={field.placeholder}
                                    onChange={(e) =>
                                        setValues({ ...values, [field.key]: e.target.value })
                                    }
                                    required={field.required !== false}
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-[#C8AD7F] outline-none"
                                />
                            )}
                        </div>
                    ))}
                    {children}
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                    >
                        Anulo
                    </button>
                    <button
                        type="submit"
                        className="bg-[#C8AD7F] text-white px-4 py-2 rounded font-medium hover:bg-[#b59b6f]"
                    >
                        {submitLabel}
                    </button>
                </div>
            </form>
        </div>
    );
}