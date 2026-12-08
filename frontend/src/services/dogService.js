import api from "./api";

export async function getDogs() {
  try {
    const response = await api.get("/dogs");
    return response.data;
  } catch (err) {
    if (!err.response) {
      throw new Error(
        "Nuk mund të lidhemi me shërbimin tani. Provo përsëri më vonë.",
        { cause: err },
      );
    }
    throw new Error(
      err.response.data?.error ||
      err.response.data?.message ||
      "Qentë nuk u ngarkuan. Provo përsëri.",
      { cause: err },
    );
  }
}