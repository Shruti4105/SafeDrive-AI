import { AlertOctagon, Phone, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import PageHeader from "../components/PageHeader";
import { useDashboardStore } from "../store/dashboardStore";

type Relation = "Spouse" | "Parent" | "Sibling" | "Friend";

export default function EmergencyContacts() {
  const {
    drivers,
    contacts,
    activeDriverId,
    addContact,
    removeContact,
    triggerEmergencyAlert,
    resetEmergencyAlerts,
    setActiveDriver,
  } = useDashboardStore();

  const [selectedDriverId, setSelectedDriverId] = useState(activeDriverId);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    relation: "Spouse" as Relation,
  });

  const driver = drivers.find((d) => d.id === selectedDriverId) ?? drivers[0];
  const driverContacts = contacts.filter(
    (c) => c.driverId === selectedDriverId,
  );
  const hasAlerts = driverContacts.some((c) => c.alertSent);

  function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }

    addContact({
      id: `ec_${Date.now()}`,
      driverId: selectedDriverId,
      name: form.name,
      phone: form.phone,
      relation: form.relation,
      alertSent: false,
    });

    toast.success(`Contact ${form.name} added`);
    setForm({ name: "", phone: "", relation: "Spouse" });
  }

  function handleTriggerAlert() {
    triggerEmergencyAlert(selectedDriverId);
    setActiveDriver(selectedDriverId);
    toast.error(`🚨 EMERGENCY ALERT SENT to all contacts for ${driver.name}`, {
      duration: 6000,
    });
  }

  function handleReset() {
    resetEmergencyAlerts(selectedDriverId);
    toast.success("Emergency alerts reset");
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl">
      <PageHeader
        title="Emergency Contacts"
        subtitle="Manage emergency contacts and simulate accident alerts"
        action={
          <select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="text-sm px-3 py-2 rounded-lg outline-none"
            style={{
              background: "oklch(0.18 0.015 250)",
              color: "oklch(0.88 0.01 250)",
              border: "1px solid oklch(0.28 0.02 250)",
            }}
          >
            {drivers.map((d) => (
              <option
                key={d.id}
                value={d.id}
                style={{ background: "oklch(0.14 0.015 250)" }}
              >
                {d.name}
              </option>
            ))}
          </select>
        }
      />

      {/* Alert buttons */}
      <div className="flex gap-3 flex-wrap">
        <button
          type="button"
          onClick={handleTriggerAlert}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all"
          style={{
            background: "oklch(0.55 0.22 25)",
            color: "oklch(0.98 0 0)",
            boxShadow: "0 0 20px oklch(0.55 0.22 25 / 0.4)",
          }}
        >
          <AlertOctagon className="w-4 h-4" />
          Simulate Accident Alert
        </button>

        {hasAlerts && (
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all"
            style={{
              background: "oklch(0.18 0.015 250)",
              color: "oklch(0.65 0.02 250)",
              border: "1px solid oklch(0.28 0.02 250)",
            }}
          >
            <RotateCcw className="w-4 h-4" />
            Reset Alerts
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Add contact form */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <h2
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            Add Contact for {driver.name}
          </h2>

          <form onSubmit={handleAddContact} className="space-y-3">
            <div>
              <label
                htmlFor="contact-name"
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Priya Sharma"
                className="w-full text-sm px-3 py-2 rounded-lg outline-none"
                style={{
                  background: "oklch(0.18 0.015 250)",
                  color: "oklch(0.88 0.01 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                }}
              />
            </div>
            <div>
              <label
                htmlFor="contact-phone"
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Phone Number
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91-98765-43210"
                className="w-full text-sm px-3 py-2 rounded-lg outline-none"
                style={{
                  background: "oklch(0.18 0.015 250)",
                  color: "oklch(0.88 0.01 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                }}
              />
            </div>
            <div>
              <label
                htmlFor="contact-relation"
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Relation
              </label>
              <select
                id="contact-relation"
                value={form.relation}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    relation: e.target.value as Relation,
                  }))
                }
                className="w-full text-sm px-3 py-2 rounded-lg outline-none"
                style={{
                  background: "oklch(0.18 0.015 250)",
                  color: "oklch(0.88 0.01 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                }}
              >
                {(["Spouse", "Parent", "Sibling", "Friend"] as Relation[]).map(
                  (r) => (
                    <option
                      key={r}
                      value={r}
                      style={{ background: "oklch(0.14 0.015 250)" }}
                    >
                      {r}
                    </option>
                  ),
                )}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: "oklch(0.65 0.22 250)",
                color: "oklch(0.98 0 0)",
              }}
            >
              Add Contact
            </button>
          </form>
        </div>

        {/* Contacts list */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <h2
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            Contacts ({driverContacts.length})
          </h2>

          {driverContacts.length > 0 ? (
            <div className="space-y-3">
              {driverContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center gap-3 p-3 rounded-lg"
                  style={{
                    background: contact.alertSent
                      ? "oklch(0.55 0.22 25 / 0.1)"
                      : "oklch(0.12 0.01 250)",
                    border: contact.alertSent
                      ? "1px solid oklch(0.55 0.22 25 / 0.3)"
                      : "1px solid transparent",
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: contact.alertSent
                        ? "oklch(0.55 0.22 25 / 0.2)"
                        : "oklch(0.65 0.22 250 / 0.1)",
                    }}
                  >
                    <Phone
                      className="w-4 h-4"
                      style={{
                        color: contact.alertSent
                          ? "oklch(0.75 0.22 25)"
                          : "oklch(0.65 0.22 250)",
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: "oklch(0.92 0.01 250)" }}
                    >
                      {contact.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.02 250)" }}
                    >
                      {contact.relation} · {contact.phone}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {contact.alertSent ? (
                      <span
                        className="text-xs px-2 py-1 rounded-full font-semibold animate-pulse-glow-red"
                        style={{
                          background: "oklch(0.55 0.22 25 / 0.15)",
                          color: "oklch(0.75 0.22 25)",
                          border: "1px solid oklch(0.55 0.22 25 / 0.4)",
                        }}
                      >
                        ALERT SENT ✓
                      </span>
                    ) : (
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{
                          background: "oklch(0.65 0.18 145 / 0.1)",
                          color: "oklch(0.65 0.18 145)",
                        }}
                      >
                        Standby
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeContact(contact.id)}
                      className="p-1.5 rounded-lg transition-colors"
                      style={{ color: "oklch(0.55 0.22 25 / 0.7)" }}
                      aria-label="Remove contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-3xl mb-2">📞</p>
              <p className="text-sm" style={{ color: "oklch(0.50 0.02 250)" }}>
                No contacts added yet
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "oklch(0.40 0.02 250)" }}
              >
                Add contacts to receive accident alerts
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
