import api from "./api";

export async function registerCitizen(form) {
  try {
    const response = await api.post("/api/citizens/register", {
      email: form.email.trim(),
      password: form.password,
      fullName: form.name.trim(),
      address: form.address.trim(),
      phone: form.phone.replace(/[\s-]/g, ""), // "044 123 456" -> "044123456"
      personalId: form.personalId,
    });
    return response.data;
  } catch (err) {
    if (!err.response) {
      throw new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
    }
    throw new Error(
      err.response.data?.error ||
        err.response.data?.message ||
        "Ndodhi një gabim. Provo përsëri."
    );
  }
}