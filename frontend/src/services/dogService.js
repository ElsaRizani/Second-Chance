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

export async function getDogById(id) {
  try {
    const response = await api.get(`/dogs/${id}`);
    return response.data;
  } catch (err) {
    throw toError(err, "Të dhënat e qenit nuk u ngarkuan. Provo përsëri.");
  }
}

export async function getDogPhotos(dogId) {
  try {
    const response = await api.get(`/dogs/${dogId}/photos`);
    return Array.isArray(response.data) ? response.data : [];
  } catch {
    return [];
  }
}

export async function uploadDogPhoto(dogId, file, isPrimary = false) {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("isPrimary", isPrimary);

    const response = await api.post(`/dogs/${dogId}/photos/upload`, formData, {
      headers: {
        "Content-Type": undefined,
      },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Fotoja nuk u ngarkua. Provo përsëri.");
  }
}

export async function setPrimaryDogPhoto(dogId, photoId) {
  try {
    const response = await api.patch(`/dogs/${dogId}/photos/${photoId}/primary`);
    return response.data;
  } catch (err) {
    throw toError(err, "Fotoja kryesore nuk u përditësua. Provo përsëri.");
  }
}

export async function deleteDogPhoto(dogId, photoId) {
  try {
    await api.delete(`/dogs/${dogId}/photos/${photoId}`);
  } catch (err) {
    throw toError(err, "Fotoja nuk u fshi. Provo përsëri.");
  }
}