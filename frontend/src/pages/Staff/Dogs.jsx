import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import { getItems, createItem, updateItem, deleteItem } from "../../services/api";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";
import { useAuth } from "../../useAuth";
import { getDogColumns } from "../../components/common/Tables/TableColumns";
import { getCaptureRecords } from "../../services/captureService";
import {
  getMyShelterDogs,
  registerCapturedDog,
  uploadDogPhoto,
} from "../../services/dogService";
import { getMyShelter } from "../../services/shelterService";
import { photoSrc } from "../../services/photoUrl";

function formatDate(date) {
  if (!date) return "—";
  const [y, m, d] = String(date).split("-");
  return d && m && y ? `${d}.${m}.${y}` : date;
}

const emptyCaptureForm = { name: "", breed: "", age: "", health: "" };

function validateCaptureDog(form) {
  const e = {};
  if (!form.name.trim()) e.name = "Emri është i detyrueshëm";
  if (!form.breed.trim()) e.breed = "Raca është e detyrueshme";
  const age = Number(form.age);
  if (form.age === "" || !Number.isInteger(age) || age < 0 || age > 30) {
    e.age = "Mosha duhet të jetë numër i plotë nga 0 deri në 30";
  }
  if (!form.health.trim()) e.health = "Përshkruaj gjendjen shëndetësore";
  return e;
}

export default function Dogs() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isManager =
    user?.role === "SHELTER_MANAGER" || user?.jobTitle === "SHELTER_MANAGER";
  const [selectedDog, setSelectedDog] = useState(null);
  const [formMode, setFormMode] = useState("CREATE");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const [tab, setTab] = useState("ALL_DOGS");
  const [search, setSearch] = useState("");
  const [dogs, setDogs] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [captures, setCaptures] = useState([]);
  const [registeredCaptureIds, setRegisteredCaptureIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedCapture, setSelectedCapture] = useState(null);
  const [captureForm, setCaptureForm] = useState(emptyCaptureForm);
  const [captureErrors, setCaptureErrors] = useState({});
  const [savingCapture, setSavingCapture] = useState(false);
  const [captureSaveError, setCaptureSaveError] = useState("");
  const [captureSuccess, setCaptureSuccess] = useState("");

  const [dogPhoto, setDogPhoto] = useState(null);
  const [dogPhotoPreview, setDogPhotoPreview] = useState(null);

  const fetchData = () => {
    setLoading(true);
    setError("");

    const capturesRequest =
      isManager && user?.id
        ? getCaptureRecords(user.id).catch(() => [])
        : getItems("/capture-records").catch(() => []);

    const myShelterDogsRequest =
      isManager && user?.id
        ? getMyShelterDogs(user.id).catch(() => [])
        : Promise.resolve([]);

    const myShelterRequest =
      isManager && user?.id
        ? getMyShelter(user.id).catch(() => null)
        : Promise.resolve(null);

    Promise.all([
      getItems("/dogs"),
      getItems("/shelters").catch(() => []),
      capturesRequest,
      myShelterDogsRequest,
      myShelterRequest,
    ])
      .then(([dogsData, sheltersData, capturesData, myShelterDogs, myShelter]) => {
        const sheltersArr = Array.isArray(sheltersData) ? sheltersData : [];
        const shelterById = new Map(
          sheltersArr.map((s) => [Number(s.id), s.name])
        );

        let filteredDogsData = Array.isArray(dogsData) ? dogsData : [];
        if (isManager && myShelter) {
          filteredDogsData = filteredDogsData.filter(
            (d) => Number(d.shelterId) === Number(myShelter.id)
          );
        }

        const normalizedDogs = filteredDogsData.map((d) => ({
          ...d,
          shelterName:
            d.shelterName ||
            d.shelter?.name ||
            shelterById.get(Number(d.shelterId)) ||
            shelterById.get(Number(d.shelter?.id)) ||
            "-",
        }));

        setDogs(normalizedDogs);
        setShelters(sheltersArr);

        const sortedCaptures = Array.isArray(capturesData)
          ? [...capturesData].sort((a, b) => b.id - a.id)
          : [];
        setCaptures(sortedCaptures);

        const regIds = new Set(
          (Array.isArray(myShelterDogs) ? myShelterDogs : [])
            .map((d) => d.captureRecordId)
            .filter(Boolean)
        );
        setRegisteredCaptureIds(regIds);
      })
      .catch(() => {
        setError("Nuk mund të merren të dhënat.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleDeleteSelected = () => {
    if (!selectedDog) {
      alert("Zgjidh një qen nga tabela fillimisht.");
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteItem("/dogs", selectedDog.id);
      setSelectedDog(null);
      setIsConfirmOpen(false);
      fetchData();
    } catch (err) {
      console.error("Gabim gjatë fshirjes së qenit:", err);
      alert(
        "Gabim: " +
        (err.response?.data?.message ||
          err.response?.data?.error ||
          err.message)
      );
    }
  };

  const dogColumns = getDogColumns(null);

  const activeDogs = dogs.filter(
    (d) => String(d.status || "").toUpperCase() !== "ADOPTED"
  );
  const adoptedDogs = dogs.filter(
    (d) => String(d.status || "").toUpperCase() === "ADOPTED"
  );

  const canModify =
    user?.role === "ADMIN" || user?.role === "SHELTER_MANAGER";

  const filterBySearch = (list) =>
    list.filter((item) =>
      Object.values(item).some((val) =>
        String(val ?? "").toLowerCase().includes(search.toLowerCase())
      )
    );

  const filteredActiveDogs = filterBySearch(activeDogs);
  const filteredAdoptedDogs = filterBySearch(adoptedDogs);

  const handleCreate = (data) => {
    const endpoint = isAdmin ? "/dogs" : "/dogs/my-shelter/capture";

    const dogData = {
      name: data.name,
      breed: data.breed,
      age: Number(data.age),
      health: data.health,
      captureId: Number(data.captureId),
    };

    if (isAdmin) {
      dogData.shelterId = Number(data.shelterId);
    }

    createItem(endpoint, dogData)
      .then(() => {
        setIsModalOpen(false);
        fetchData();
      })
      .catch((err) => alert("Gabim: " + err.message));
  };

  const handleUpdate = async (data) => {
    try {
      const dogData = {
        name: data.name,
        breed: data.breed,
        age: Number(data.age),
        health: data.health,
        captureId: Number(data.captureId),
      };

      if (isAdmin) {
        dogData.shelterId = Number(data.shelterId);
      }

      await updateItem("/dogs", selectedDog.id, dogData);

      setIsModalOpen(false);
      setSelectedDog(null);

      fetchData();
    } catch (err) {
      alert("Gabim gjatë përditësimit: " + err.message);
    }
  };

  const handleEdit = () => {
    if (!selectedDog) {
      alert("Zgjidh një qen nga tabela fillimisht.");
      return;
    }

    setFormMode("EDIT");
    setIsModalOpen(true);
  };

  const dogFields = [
    { key: "name", label: "Emri i Qenit" },
    { key: "breed", label: "Raca" },
    { key: "age", label: "Mosha (vjeç)", type: "number" },
    { key: "health", label: "Gjendja shëndetësore" },

    ...(isAdmin
      ? [
        {
          key: "shelterId",
          label: "Zgjidh Strehëtoren",
          type: "select",
          options: shelters.map((s) => ({ value: s.id, label: s.name })),
        },
      ]
      : []),

    {
      key: "captureId",
      label: "Zgjidh Kapjen",
      type: "select",
      options: captures
        .filter((c) => !registeredCaptureIds.has(c.id))
        .map((c) => ({
          value: c.id,
          label: `Kapja #${c.id} - ${c.strayReport?.location ||
            c.strayReportLocation ||
            c.location ||
            "Pa lokacion"
            }`,
        })),
    },
  ];

  const openCaptureModal = (capture) => {
    setSelectedCapture(capture);
    setCaptureForm(emptyCaptureForm);
    setCaptureErrors({});
    setCaptureSaveError("");
    setCaptureSuccess("");
    setDogPhoto(null);
    setDogPhotoPreview(null);
  };

  const handleCaptureChange = (e) => {
    const { name, value } = e.target;
    setCaptureForm((prev) => ({ ...prev, [name]: value }));
    setCaptureErrors((prev) => ({ ...prev, [name]: "" }));
    setCaptureSaveError("");
  };

  const handleDogPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setDogPhoto(null);
      setDogPhotoPreview(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Lejohen vetëm foto JPG, PNG ose WEBP.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Fotoja nuk mund të jetë më e madhe se 5 MB.");
      e.target.value = "";
      return;
    }
    setDogPhoto(file);
    setDogPhotoPreview(URL.createObjectURL(file));
  };

  const handleCaptureSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateCaptureDog(captureForm);
    if (Object.keys(validationErrors).length > 0) {
      setCaptureErrors(validationErrors);
      return;
    }

    setSavingCapture(true);
    try {
      const dogId = await registerCapturedDog(
        user.id,
        selectedCapture.id,
        captureForm
      );

      if (dogPhoto && dogId) {
        await uploadDogPhoto(dogId, dogPhoto, true);
      }

      setRegisteredCaptureIds((prev) => new Set(prev).add(selectedCapture.id));
      setCaptureSuccess(
        `${captureForm.name.trim()} u regjistrua në strehimore.`
      );
      setSelectedCapture(null);
      setDogPhoto(null);
      setDogPhotoPreview(null);
      fetchData();
    } catch (err) {
      setCaptureSaveError(err.message);
    } finally {
      setSavingCapture(false);
    }
  };

  const captureInputClass = (field) =>
    `w-full rounded-lg border px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-2 transition ${captureErrors[field]
      ? "border-red-400 focus:ring-red-200"
      : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    }`;

  const filteredCaptures = captures.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(c.id).includes(q) ||
      String(c.strayReportId ?? "").includes(q) ||
      (c.strayReportLocation || c.strayReport?.location || "")
        .toLowerCase()
        .includes(q) ||
      (c.strayReportColor || c.strayReport?.color || "")
        .toLowerCase()
        .includes(q) ||
      (c.recordedByName || "").toLowerCase().includes(q)
    );
  });

  const pendingCapturesCount = captures.filter(
    (c) => !registeredCaptureIds.has(c.id)
  ).length;

  const tabs = [
    { key: "ALL_DOGS", label: "Të gjithë Qentë", count: activeDogs.length },
    { key: "ADOPTED", label: "Qentë e Adoptuar", count: adoptedDogs.length },
    { key: "CAPTURED", label: "Qentë e Kapur", count: captures.length },
  ];

  return (
    <PageContainer
      title="Qentë"
      subtitle="Menaxho qentë në strehimore, të adoptuarit dhe kapjet në terren."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder={
        tab === "CAPTURED"
          ? "Kërko sipas vendndodhjes, ngjyrës ose ID-së..."
          : "Kërko sipas emrit ose racës..."
      }
      tabs={tabs}
      activeTab={tab}
      onTabChange={(value) => {
        setTab(value);
        setSelectedDog(null);
      }}
      onAdd={
        tab === "ALL_DOGS" && isAdmin
          ? () => {
            setFormMode("CREATE");
            setSelectedDog(null);
            setIsModalOpen(true);
          }
          : null
      }
      onEdit={tab === "ALL_DOGS" && canModify ? handleEdit : null}
      onDelete={tab === "ALL_DOGS" && canModify ? handleDeleteSelected : null}
      addButtonText="Shto Qen"
      updateButtonText="Edito Qen"
      deleteButtonText="Fshij Qen"
    >
      {tab === "ALL_DOGS" && (
        <>
          <DataTable
            columns={dogColumns}
            data={filteredActiveDogs}
            loading={loading}
            error={error}
            onRowClick={setSelectedDog}
            selectedId={selectedDog?.id}
          />

          {isModalOpen && (
            <UniversalForm
              title={
                formMode === "CREATE"
                  ? "Shto Qen të Ri (Nga Kapja)"
                  : "Edito Qenin"
              }
              fields={dogFields}
              initialValues={formMode === "EDIT" ? selectedDog : {}}
              onSubmit={formMode === "CREATE" ? handleCreate : handleUpdate}
              onClose={() => {
                setIsModalOpen(false);
                setSelectedDog(null);
              }}
            />
          )}
        </>
      )}

      {tab === "ADOPTED" && (
        <div>
          <p className="mb-4 text-sm text-gray-500">
            Qentë për të cilët është finalizuar kontrata e adoptimit.
          </p>
          <DataTable
            columns={dogColumns}
            data={filteredAdoptedDogs}
            loading={loading}
            error={error}
          />
        </div>
      )}

      {tab === "CAPTURED" && (
        <div>
          <p className="mb-4 text-sm text-gray-500">
            Qentë që ekipi i ka kapur nga raportimet.
            {pendingCapturesCount > 0 && (
              <> {pendingCapturesCount} presin të regjistrohen në strehimore.</>
            )}
          </p>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {captureSuccess && (
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
              <span className="flex-1">{captureSuccess}</span>
              <button
                type="button"
                onClick={() => setTab("ALL_DOGS")}
                className="underline text-left sm:text-right"
              >
                Shiko te Të gjithë Qentë
              </button>
            </div>
          )}

          {!loading && !error && captures.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center text-gray-400 shadow-sm">
              Nuk ka ende qen të kapur.
            </div>
          )}

          {!loading && captures.length > 0 && (
            <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-[#FAF7F1] text-left text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Kapja #</th>
                    <th className="px-5 py-3 font-medium">Foto</th>
                    <th className="px-5 py-3 font-medium">Raportimi</th>
                    <th className="px-5 py-3 font-medium">Vendndodhja</th>
                    <th className="px-5 py-3 font-medium">Ngjyra</th>
                    <th className="px-5 py-3 font-medium">Data e kapjes</th>
                    <th className="px-5 py-3 font-medium">Regjistruar nga</th>
                    <th className="px-5 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3ECDF]">
                  {filteredCaptures.map((c) => {
                    const photo =
                      c.strayReportPhotoURL || c.strayReport?.photoUrl;
                    const location =
                      c.strayReportLocation ||
                      c.strayReport?.location ||
                      c.location ||
                      "—";
                    const color =
                      c.strayReportColor ?? c.strayReport?.color ?? "—";
                    return (
                      <tr key={c.id}>
                        <td className="px-5 py-4 text-gray-400">{c.id}</td>
                        <td className="px-5 py-4">
                          {photo ? (
                            <img
                              src={photoSrc(photo)}
                              alt="Qeni"
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-[#F3ECDF]" />
                          )}
                        </td>
                        <td className="px-5 py-4 text-gray-700">
                          {c.strayReportId ? `#${c.strayReportId}` : "—"}
                        </td>
                        <td className="px-5 py-4 font-medium text-gray-900">
                          {location}
                        </td>
                        <td className="px-5 py-4 text-gray-700">{color}</td>
                        <td className="px-5 py-4 text-gray-700">
                          {formatDate(c.captureDate)}
                        </td>
                        <td className="px-5 py-4 text-gray-700">
                          {c.recordedByName ?? "—"}
                        </td>
                        <td className="px-5 py-4 text-right">
                          {registeredCaptureIds.has(c.id) ? (
                            <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                              Në strehimore
                            </span>
                          ) : (
                            isManager && (
                              <button
                                type="button"
                                onClick={() => openCaptureModal(c)}
                                className="whitespace-nowrap rounded-lg bg-[#C8AD7F] px-3 py-1.5 text-xs font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
                              >
                                Regjistro në strehimore
                              </button>
                            )
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {selectedCapture && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
              onClick={() => !savingCapture && setSelectedCapture(null)}
            >
              <form
                onSubmit={handleCaptureSubmit}
                noValidate
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto"
              >
                <div>
                  <h2 className="text-lg font-semibold text-[#6B5738]">
                    Regjistro qenin në strehimore
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Kapja #{selectedCapture.id} ·{" "}
                    {selectedCapture.strayReportLocation ||
                      selectedCapture.strayReport?.location ||
                      "—"}
                    {(selectedCapture.strayReportColor ||
                      selectedCapture.strayReport?.color) && (
                        <>
                          {" "}
                          ·{" "}
                          {selectedCapture.strayReportColor ||
                            selectedCapture.strayReport?.color}
                        </>
                      )}
                  </p>
                </div>

                {captureSaveError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {captureSaveError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Emri
                    </label>
                    <input
                      name="name"
                      value={captureForm.name}
                      onChange={handleCaptureChange}
                      placeholder="P.sh. Max"
                      className={captureInputClass("name")}
                    />
                    {captureErrors.name && (
                      <p className="mt-1 text-xs text-red-600">
                        {captureErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Raca
                    </label>
                    <input
                      name="breed"
                      value={captureForm.breed}
                      onChange={handleCaptureChange}
                      placeholder="P.sh. E përzier"
                      className={captureInputClass("breed")}
                    />
                    {captureErrors.breed && (
                      <p className="mt-1 text-xs text-red-600">
                        {captureErrors.breed}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mosha e vlerësuar (vjet)
                  </label>
                  <input
                    name="age"
                    type="number"
                    min="0"
                    max="30"
                    value={captureForm.age}
                    onChange={handleCaptureChange}
                    className={captureInputClass("age")}
                  />
                  {captureErrors.age && (
                    <p className="mt-1 text-xs text-red-600">
                      {captureErrors.age}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gjendja shëndetësore
                  </label>
                  <textarea
                    name="health"
                    rows={3}
                    value={captureForm.health}
                    onChange={handleCaptureChange}
                    placeholder="P.sh. Plagë e lehtë në këmbën e pasme, ka nevojë për vaksinim."
                    className={`${captureInputClass("health")} resize-none`}
                  />
                  {captureErrors.health && (
                    <p className="mt-1 text-xs text-red-600">
                      {captureErrors.health}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fotoja e profilit{" "}
                    <span className="font-normal text-gray-400">
                      (opsionale)
                    </span>
                  </label>
                  {dogPhotoPreview ? (
                    <div className="flex items-start gap-4">
                      <img
                        src={dogPhotoPreview}
                        alt="Pamje paraprake"
                        className="h-28 w-28 rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setDogPhoto(null);
                          setDogPhotoPreview(null);
                        }}
                        className="text-sm font-medium text-red-600 hover:underline"
                      >
                        Hiq foton
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#DCC6A0] px-4 py-4 text-sm text-[#6B5738] hover:bg-[#FAF7F1] transition">
                      Zgjidh një foto
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleDogPhotoChange}
                      />
                    </label>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCapture(null)}
                    disabled={savingCapture}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-60"
                  >
                    Anulo
                  </button>
                  <button
                    type="submit"
                    disabled={savingCapture}
                    className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60"
                  >
                    {savingCapture ? "Duke u ruajtur..." : "Regjistro"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
      <ConfirmDialog
        open={isConfirmOpen}
        title="Fshij qenin?"
        message={`A je i sigurt që dëshiron ta fshish qenin ${selectedDog?.name}?`}
        confirmLabel="Po, fshije"
        cancelLabel="Anulo"
        danger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </PageContainer>
  );
}