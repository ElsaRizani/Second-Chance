import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ConfirmDialog from "../../../components/common/Dialogs/ConfirmDialog";
import {
  cancelDonation,
  cancelInKindDonation,
  changeSponsorship,
  getMyDonations,
  getMyInvoices,
  getMyInKindDonations,
  getMySponsorships,
} from "../../../services/donationService";
import { euro, formatDate } from "./donationUtils";
import { ErrorBox, SmallButton, StatusBadge } from "./DonationUI";

function Section({ title, empty, items, children }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-[#6B5738]">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-gray-400">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-gray-100">{children}</ul>
      )}
    </div>
  );
}

function Row({ main, sub, status, children }) {
  return (
    <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
      <div>
        <p className="font-medium text-gray-900">{main}</p>
        <p className="text-sm text-gray-500">{sub}</p>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status={status} />
        {children}
      </div>
    </li>
  );
}

export default function MyDonations() {
  const [data, setData] = useState({ donations: [], sponsorships: [], inKind: [], invoices: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(
    () =>
      Promise.all([getMyDonations(), getMySponsorships(), getMyInKindDonations(), getMyInvoices()])
        .then(([donations, sponsorships, inKind, invoices]) => {
          setData({ donations, sponsorships, inKind, invoices });
          setError("");
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  // veprimet qe s'kthehen pyten njeher
  const ask = (message, action) => setConfirm({ message, action });

  if (loading) return <p className="py-10 text-center text-gray-500">Duke u ngarkuar...</p>;

  const { donations, sponsorships, inKind, invoices } = data;

  return (
    <div className="space-y-6">
      <ErrorBox message={error} />

      <Section title="Sponsorizimet e mia" empty="S'ke asnjë sponsorizim ende." items={sponsorships}>
        {sponsorships.map((s) => (
          <Row key={s.id} main={`${s.dogName} · ${euro(s.monthlyAmount)} / muaj`} sub={`Nga ${formatDate(s.startDate)}`} status={s.status}>
            {s.status === "ACTIVE" && (
              <SmallButton disabled={busy} onClick={() => run(() => changeSponsorship(s.id, "pause"))}>Pauzo</SmallButton>
            )}
            {s.status === "PAUSED" && (
              <SmallButton disabled={busy} onClick={() => run(() => changeSponsorship(s.id, "resume"))}>Rifillo</SmallButton>
            )}
            {(s.status === "ACTIVE" || s.status === "PAUSED") && (
              <SmallButton
                danger
                disabled={busy}
                onClick={() => ask(`A je i sigurt që do ta anulosh sponsorizimin e ${s.dogName}?`, () => changeSponsorship(s.id, "cancel"))}
              >
                Anulo
              </SmallButton>
            )}
          </Row>
        ))}
      </Section>

      <Section title="Donacionet e mia" empty="S'ke bërë asnjë donacion ende." items={donations}>
        {donations.map((d) => (
          <Row key={d.id} main={euro(d.amount)} sub={formatDate(d.donationDate)} status={d.status}>
            {d.status === "PENDING" && (
              <SmallButton danger disabled={busy} onClick={() => ask("A je i sigurt që do ta anulosh këtë donacion?", () => cancelDonation(d.id))}>
                Anulo
              </SmallButton>
            )}
          </Row>
        ))}
      </Section>

      <Section title="Donacionet në natyrë" empty="S'ke dhuruar ende në natyrë." items={inKind}>
        {inKind.map((d) => (
          <Row key={d.id} main={`${d.quantity} ${d.unit} ${d.itemName}`} sub={`Për ${d.dogName} · ${formatDate(d.donatedDate)}`} status={d.status}>
            {d.status === "PENDING" && (
              <SmallButton danger disabled={busy} onClick={() => ask("A je i sigurt që do ta anulosh këtë donacion?", () => cancelInKindDonation(d.id))}>
                Anulo
              </SmallButton>
            )}
          </Row>
        ))}
      </Section>

      <Section title="Faturat e mia" empty="S'ke ende asnjë pagesë të kryer." items={invoices}>
        {invoices.map((i) => (
          <Row key={i.paymentId} main={`${i.description} · ${euro(i.amount)}`} sub={`Nr. ${i.number} · ${formatDate(i.paymentDate)}`} status="SUCCESSFUL">
            <Link
              to={`/faturat/${i.paymentId}`}
              className="rounded-lg border border-[#DCC6A0] px-3 py-1 text-sm text-[#6B5738] hover:bg-[#F5EFE6]"
            >
              Fatura
            </Link>
          </Row>
        ))}
      </Section>

      <ConfirmDialog
        open={!!confirm}
        title="Anulo"
        message={confirm?.message}
        confirmLabel="Po, anulo"
        cancelLabel="Jo"
        danger
        onConfirm={() => run(confirm.action)}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
