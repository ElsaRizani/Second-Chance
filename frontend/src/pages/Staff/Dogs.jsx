import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import ActionsColumn from "../../components/common/Tables/ActionsColumn";
import FormModal from "../../components/common/Dialogs/FormModal";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";
import { getItems, createItem, updateItem, deleteItem } from "../../services/api";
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
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [registeredCaptureIds, setRegisteredCaptureIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedCapture, setSelectedCapture] = useState(null);
  const [savingCapture, setSavingCapture] = useState(false);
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
      getItems("/medical-records").catch(() => []),
    ])
      .then(
        ([
          dogsData,
          sheltersData,
          capturesData,
          myShelterDogs,
          myShelter,
          medicalRecordsData,
        ]) => {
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
          setMedicalRecords(
            Array.isArray(medicalRecordsData) ? medicalRecordsData : []
          );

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
        }
      )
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

  const openCaptureModal = (capture) => {
    setSelectedCapture(capture);
    setCaptureSuccess("");
    setDogPhoto(null);
    setDogPhotoPreview(null);
  };

  const matchesDog = (item, dog) => {
    const itemDogId = item.dogId ?? item.dogID ?? item.dog?.id;
    if (itemDogId != null) {
      return Number(itemDogId) === Number(dog.id);
    }
    const itemName = (item.dogName || "").trim().toLowerCase();
    const dogName = (dog.name || "").trim().toLowerCase();
    return Boolean(itemName) && itemName === dogName;
  };

  const isVerifiedDog = (dog) => medicalRecords.some((r) => matchesDog(r, dog));

  const captureColumns = [
    {
      key: "id",
      label: "Kapja #",
      render: (val) => <span className="text-gray-400">{val}</span>,
    },
    {
      key: "photo",
      label: "Foto",
      render: (_, c) => {
        const photo = c.strayReportPhotoURL || c.strayReport?.photoUrl;
        return photo ? (
          <img
            src={photoSrc(photo)}
            alt="Qeni"
            className="h-12 w-12 rounded-lg object-cover"
          />
        ) : (
          <div className="h-12 w-12 rounded-lg bg-[#F3ECDF]" />
        );
      },
    },
    {
      key: "strayReportId",
      label: "Raportimi",
      render: (val, c) => {
        const id = val ?? c.strayReport?.id;
        return id ? `#${id}` : "—";
      },
    },
    {
      key: "location",
      label: "Vendndodhja",
      render: (_, c) =>
        c.strayReportLocation || c.strayReport?.location || c.location || "—",
    },
    {
      key: "color",
      label: "Ngjyra",
      render: (_, c) =>
        c.strayReportColor ?? c.strayReport?.color ?? c.color ?? "—",
    },
    {
      key: "captureDate",
      label: "Data e kapjes",
      render: (val) => formatDate(val),
    },
    {
      key: "recordedByName",
      label: "Regjistruar nga",
      render: (_, c) =>
        c.recordedByName || c.recordedBy?.fullName || c.recordedBy?.name || "—",
    },
    {
      key: "actions",
      label: "Veprime",
      render: (_, c) => {
        if (!registeredCaptureIds.has(c.id)) {
          return <ActionsColumn row={c} onClick={openCaptureModal} />;
        }

        const dog = dogs.find(
          (d) => Number(d.captureRecordId) === Number(c.id)
        );

        if (dog && isVerifiedDog(dog)) {
          return (
            <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
              Verifikuar nga veterinari
            </span>
          );
        }

        return (
          <span className="whitespace-nowrap rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
            Në pritje të verifikimit veterinar
          </span>
        );
      },
    },
  ];

  // Exclude unverified captured dogs from available/active list
  const activeDogs = dogs.filter((d) => {
    const isAdopted = String(d.status || "").toUpperCase() === "ADOPTED";
    if (isAdopted) return false;
    if (d.captureRecordId) {
      return isVerifiedDog(d);
    }
    return true;
  });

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

  const submitCaptureRegistration = async (data) => {
    setSavingCapture(true);
    try {
      const dogPayload = {
        name: (data.name || "").trim() || `Qen i kapur #${selectedCapture.id}`,
        breed: (data.breed || "").trim() || "E panjohur",
        age: Number(data.age) || 0,
        health:
          (data.health || "").trim() || "Në pritje të verifikimit veterinar",
      };

      const dogId = await registerCapturedDog(
        user.id,
        selectedCapture.id,
        dogPayload
      );

      if (dogPhoto && dogId) {
        await uploadDogPhoto(dogId, dogPhoto, true);
      }

      setRegisteredCaptureIds((prev) => new Set(prev).add(selectedCapture.id));
      setCaptureSuccess(
        `${dogPayload.name} u regjistrua dhe pret verifikimin veterinar.`
      );
      setSelectedCapture(null);
      setDogPhoto(null);
      setDogPhotoPreview(null);
      fetchData();
    } catch (err) {
      alert("Gabim: " + err.message);
    } finally {
      setSavingCapture(false);
    }
  };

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

  const captureFields = [
    {
      key: "name",
      label: "Emri i Qenit (i përkohshëm)",
      optional: true,
      required: false,
      placeholder: "P.sh. Max",
    },
    {
      key: "breed",
      label: "Raca (e përkohshme)",
      optional: true,
      required: false,
      placeholder: "P.sh. E përzier",
    },
    {
      key: "age",
      label: "Mosha (e vlerësuar)",
      type: "number",
      optional: true,
      required: false,
      placeholder: "0",
    },
    {
      key: "health",
      label: "Gjendja shëndetësore (fillestare — konfirmohet nga veterinari)",
      optional: true,
      required: false,
      placeholder: "P.sh. Në pritje të kontrollit",
    },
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
            <div className="mb-4 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
              {captureSuccess}
            </div>
          )}

          <DataTable
            columns={captureColumns}
            data={filteredCaptures}
            loading={loading}
            error={error}
          />

          {selectedCapture && (
            <FormModal
              title="Regjistro Qenin (Në pritje të verifikimit veterinar)"
              subtitle={`Kapja #${selectedCapture.id}`}
              notice="Ky qen nuk konsiderohet i akomoduar plotësisht në strehimore derisa veterineri të konfirmojë gjendjen shëndetësore me Kartelë Mjekësore."
              submitLabel={
                savingCapture
                  ? "Duke u ruajtur..."
                  : "Regjistro dhe dërgo për verifikim"
              }
              fields={captureFields}
              initial={{}}
              onSave={submitCaptureRegistration}
              onClose={() => !savingCapture && setSelectedCapture(null)}
            >
              <div className="rounded-xl bg-[#FAF7F1] p-3 text-xs text-gray-700 space-y-1">
                <p>
                  <span className="font-semibold">Raportimi:</span>{" "}
                  {selectedCapture.strayReportId
                    ? `#${selectedCapture.strayReportId}`
                    : selectedCapture.strayReport?.id
                      ? `#${selectedCapture.strayReport.id}`
                      : "—"}
                </p>
                <p>
                  <span className="font-semibold">Vendndodhja:</span>{" "}
                  {selectedCapture.strayReportLocation ||
                    selectedCapture.strayReport?.location ||
                    selectedCapture.location ||
                    "—"}
                </p>
                <p>
                  <span className="font-semibold">Ngjyra:</span>{" "}
                  {selectedCapture.strayReportColor ||
                    selectedCapture.strayReport?.color ||
                    selectedCapture.color ||
                    "—"}
                </p>
                {(selectedCapture.strayReportPhotoURL ||
                  selectedCapture.strayReport?.photoUrl) && (
                    <img
                      src={photoSrc(
                        selectedCapture.strayReportPhotoURL ||
                        selectedCapture.strayReport?.photoUrl
                      )}
                      alt="Foto e raportit"
                      className="mt-2 h-20 w-20 rounded-lg object-cover"
                    />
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
                      className="h-24 w-24 rounded-lg object-cover"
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
                  <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#DCC6A0] px-4 py-3 text-sm text-[#6B5738] hover:bg-[#FAF7F1] transition">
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
            </FormModal>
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