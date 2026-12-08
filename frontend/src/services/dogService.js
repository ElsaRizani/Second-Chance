import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

function dogBody(form) {
  return {
    name: form.name.trim(),
    breed: form.breed.trim(),
    age: Number(form.age),
    health: form.health.trim(),
  };
}

// Lista publike (mysafir + qytetar)
export async function getDogs() {
  try {
    const response = await api.get("/dogs");
    return response.data;
  } catch (err) {
    throw toError(err, "Qentë nuk u ngarkuan. Provo përsëri.");
  }
}

export async function getMyShelterDogs(userId) {
  try {
    const response = await api.get("/dogs/my-shelter", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Qentë e strehimores nuk u ngarkuan. Provo përsëri.");
  }
}

export async function registerCapturedDog(userId, captureId, form) {
  try {
    const response = await api.post(
      "/dogs/my-shelter/capture",
      { captureId, ...dogBody(form) },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Qeni nuk u regjistrua. Provo përsëri.");
  }
}

export async function registerSurrenderedDog(userId, surrenderId, form) {
  try {
    const response = await api.post(
      "/dogs/my-shelter/surrender",
      { surrenderId, ...dogBody(form) },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Qeni nuk u regjistrua. Provo përsëri.");
  }
}