import api from "./api";
import { refreshCsrfToken } from "./authService";

export async function registerCitizen(form) {
  try {
    await refreshCsrfToken();

    const response = await api.post("/api/citizens/register", {
      email: form.email.trim(),
      password: form.password,
      fullName: form.name.trim(),
      address: form.address.trim(),
      phone: form.phone.replace(/[\s-]/g, ""),
    });

    return response.data;
  } catch (err) {
    if (!err.response) {
      throw new Error(
        "Nuk mund te lidhemi me sherbimin tani. Provo perseri me vone.",
        { cause: err },
      );
    }

    throw new Error(
      err.response.data?.error ||
      err.response.data?.message ||
      "Ndodhi nje gabim. Provo perseri.",
      { cause: err },
    );
  }
}