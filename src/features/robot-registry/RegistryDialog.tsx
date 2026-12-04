"use client";
import { useRef, useState, type FormEvent } from "react";
import {
  ApiError,
  catalog,
  type ApiClient,
  type Robot,
  type Group,
  type Registration,
  type Model,
  type Owner,
  type Site,
  type Preview,
  type Operation,
} from "@/src/lib/api/registry";
import { Modal, Button, ErrorBox } from "./ui";
import s from "./Registry.module.css";
export type DialogState = {
  kind:
    | "register"
    | "edit"
    | "assign"
    | "archive"
    | "verify"
    | "certificate"
    | "createGroup"
    | "editGroup"
    | "deleteGroup"
    | "approve"
    | "reject"
    | "resubmit"
    | "import";
  robot?: Robot;
  group?: Group;
  request?: Registration;
  selected?: Robot[];
};
const titles: Record<DialogState["kind"], string> = {
  register: "Register Robot",
  edit: "Edit Identity",
  assign: "Assign Group",
  archive: "Archive Robot",
  verify: "Verify Identity",
  certificate: "Certificate Operation",
  createGroup: "Create Group",
  editGroup: "Edit Group",
  deleteGroup: "Delete Group",
  approve: "Approve Registration",
  reject: "Reject Registration",
  resubmit: "Resubmit Registration",
  import: "Import CSV",
};
export function RegistryDialog({
  dialog,
  api,
  models,
  owners,
  sites,
  groups,
  close,
  done,
}: {
  dialog: DialogState;
  api: ApiClient;
  models: Model[];
  owners: Owner[];
  sites: Site[];
  groups: Group[];
  close: () => void;
  done: (robot?: Robot, operation?: Operation) => void;
}) {
  const { kind, robot, group, request } = dialog;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError>();
  const [modelId, setModelId] = useState(robot?.model.id ?? "");
  const [ownerId, setOwnerId] = useState(robot?.owner.id ?? "");
  const [siteId, setSiteId] = useState(robot?.site?.id ?? "");
  const [version, setVersion] = useState(
    request?.version ?? robot?.version ?? group?.version ?? 1,
  );
  const [latest, setLatest] = useState("");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState<Preview>();
  const [results, setResults] = useState<string[]>([]);
  const key = useRef({ payload: "", value: "" });
  const idempotency = (body: unknown) => {
    const payload = JSON.stringify(body);
    if (key.current.payload !== payload)
      key.current = { payload, value: crypto.randomUUID() };
    return key.current.value;
  };
  async function reload() {
    setBusy(true);
    try {
      if (robot) {
        const fresh = await api.request<Robot>(`/robots/${robot.id}`);
        setVersion(fresh.version);
        setLatest(
          `Latest version ${fresh.version}: ${fresh.name}, ${fresh.serial}, ${fresh.lifecycle}. Review your draft before saving.`,
        );
      } else if (group) {
        const fresh = (await catalog<Group>(api, "/groups")).find(
          (g) => g.id === group.id,
        );
        if (!fresh) throw new ApiError(404, "Group no longer exists.");
        setVersion(fresh.version);
        setLatest(
          `Latest version ${fresh.version}: ${fresh.name}. Review your draft.`,
        );
      }
      setError(undefined);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setBusy(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(undefined);
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    try {
      if (kind === "import") {
        if (!preview) {
          if (!file) throw new ApiError(400, "Choose a CSV file.");
          if (file.size > 2 * 1024 * 1024)
            throw new ApiError(413, "CSV exceeds 2 MB.");
          const upload = new FormData();
          upload.set("file", file);
          setPreview(
            await api.request<Preview>("/robot-imports/preview", {
              method: "POST",
              body: upload,
            }),
          );
        } else {
          await api.request(`/robot-imports/${preview.batchId}/commit`, {
            method: "POST",
            body: {},
            key: idempotency(preview.batchId),
          });
          done();
        }
      } else if (kind === "register" || kind === "edit") {
        const body = {
          name: text("name"),
          serial: text("serial").toUpperCase(),
          modelId: text("modelId"),
          ownerId: text("ownerId"),
          siteId: text("siteId") || null,
          tags: text("tags")
            ? text("tags")
                .split("|")
                .map((tag) => tag.trim())
                .filter(Boolean)
            : [],
          ...(kind === "edit" ? { version } : {}),
        };
        if (robot?.lifecycle === "active") {
          body.serial = robot.serial;
          body.modelId = robot.model.id;
        }
        const saved = await api.request<Robot>(
          kind === "edit" ? `/robots/${robot!.id}` : "/robots",
          {
            method: kind === "edit" ? "PATCH" : "POST",
            body,
            ...(kind === "register" ? { key: idempotency(body) } : {}),
          },
        );
        done(saved);
      } else if (kind === "createGroup" || kind === "editGroup") {
        await api.request(
          kind === "createGroup" ? "/groups" : `/groups/${group!.id}`,
          {
            method: kind === "createGroup" ? "POST" : "PATCH",
            body: {
              name: text("name"),
              description: text("description") || null,
              ...(kind === "editGroup" ? { version } : {}),
            },
          },
        );
        done();
      } else if (kind === "deleteGroup") {
        await api.request(`/groups/${group!.id}`, {
          method: "DELETE",
          body: { version },
        });
        done();
      } else if (kind === "assign") {
        const groupIds = form.getAll("groupIds").map(String);
        const targets = dialog.selected ?? [robot!];
        const messages: string[] = [];
        let failed = false;
        for (const target of targets) {
          try {
            await api.request(`/robots/${target.id}/groups`, {
              method: "PUT",
              body: {
                version: targets.length === 1 ? version : target.version,
                groupIds,
              },
            });
            messages.push(`${target.displayId}: saved`);
          } catch (e) {
            failed = true;
            messages.push(`${target.displayId}: ${(e as Error).message}`);
          }
        }
        if (failed) {
          setResults(messages);
          throw new ApiError(
            409,
            "Some assignments failed. Successful assignments remain saved. Reload inventory before retrying failed robots.",
          );
        }
        done();
      } else if (kind === "approve" || kind === "reject") {
        const body = {
          version,
          ...(kind === "reject" ? { reason: text("reason") } : {}),
        };
        await api.request(`/registration-requests/${request!.id}/${kind}`, {
          method: "POST",
          body,
          key: idempotency(body),
        });
        done();
      } else if (kind === "certificate") {
        const body = {
          version,
          kind: robot!.certificate.status === "missing" ? "issue" : "rotate",
        };
        const operation = await api.request<Operation>(
          `/robots/${robot!.id}/certificate-operations`,
          { method: "POST", body, key: idempotency(body) },
        );
        done(undefined, operation);
      } else {
        const suffix =
          kind === "verify"
            ? "verify-identity"
            : kind === "resubmit"
              ? "registration-requests"
              : "archive";
        const body = {
          version,
          ...(kind === "verify"
            ? { evidenceReference: text("evidenceReference") }
            : kind === "archive"
              ? { reason: text("reason") }
              : {}),
        };
        await api.request(`/robots/${robot!.id}/${suffix}`, {
          method: "POST",
          body,
          ...(kind !== "verify" ? { key: idempotency(body) } : {}),
        });
        done();
      }
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e
          : new ApiError(503, "Unable to save. Retry with the same inputs."),
      );
    } finally {
      setBusy(false);
    }
  }
  const identity = kind === "register" || kind === "edit";
  const groupForm = kind === "createGroup" || kind === "editGroup";
  return (
    <Modal title={titles[kind]} busy={busy} close={close}>
      <form onSubmit={submit}>
        <ErrorBox error={error} />
        {error?.status === 409 &&
          (robot || group) &&
          kind !== "approve" &&
          kind !== "reject" && (
            <Button disabled={busy} onClick={() => void reload()}>
              Reload latest version
            </Button>
          )}
        {latest && <p role="status">{latest}</p>}
        {identity && (
          <div className={s.formGrid}>
            <label>
              Name
              <input
                name="name"
                required
                maxLength={120}
                defaultValue={robot?.name}
              />
            </label>
            <label>
              Serial
              <input
                name="serial"
                required
                maxLength={100}
                defaultValue={robot?.serial}
                disabled={robot?.lifecycle === "active"}
              />
            </label>
            <label>
              Model
              <select
                aria-label="Model"
                name="modelId"
                required
                value={modelId}
                onChange={(event) => setModelId(event.target.value)}
                disabled={robot?.lifecycle === "active"}
              >
                <option value="">Select model</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} · {m.type}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Owner
              <select
                aria-label="Owner"
                name="ownerId"
                required
                value={ownerId}
                onChange={(event) => setOwnerId(event.target.value)}
              >
                <option value="">Select owner</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Site (optional)
              <select
                aria-label="Site (optional)"
                name="siteId"
                value={siteId}
                onChange={(event) => setSiteId(event.target.value)}
              >
                <option value="">Unassigned</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.plantName} / {site.lineName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tags (separate with |)
              <input
                name="tags"
                defaultValue={robot?.tags.join("|")}
                maxLength={819}
              />
              <small>Up to 20 tags, 40 characters each.</small>
            </label>
            {kind === "register" && (
              <p>
                Creates a pending robot and registration request. Approval does
                not mean the robot is active.
              </p>
            )}
          </div>
        )}
        {groupForm && (
          <div className={s.formGrid}>
            <label>
              Group name
              <input
                name="name"
                required
                maxLength={120}
                defaultValue={group?.name}
              />
            </label>
            <label>
              Description
              <textarea
                name="description"
                maxLength={1000}
                defaultValue={group?.description ?? ""}
              />
            </label>
          </div>
        )}
        {kind === "assign" && (
          <fieldset>
            <legend>
              Replace group assignments for {dialog.selected?.length ?? 1}{" "}
              robot(s)
            </legend>
            {groups.length ? (
              groups.map((g) => (
                <label key={g.id} className={s.check}>
                  <input
                    type="checkbox"
                    name="groupIds"
                    value={g.id}
                    defaultChecked={robot?.groups.some(
                      (current) => current.id === g.id,
                    )}
                  />
                  {g.name}
                </label>
              ))
            ) : (
              <p>No groups yet. Create a group first.</p>
            )}
            <p>Unchecking all groups removes all assignments.</p>
          </fieldset>
        )}
        {kind === "archive" && (
          <>
            <p>
              Archive{" "}
              <strong>
                {robot?.displayId} · {robot?.name}
              </strong>
              ? This retires the robot and revokes its DEMO credentials. There
              is no restore operation.
            </p>
            <label>
              Reason
              <textarea name="reason" required maxLength={500} />
            </label>
          </>
        )}
        {kind === "deleteGroup" && (
          <p>
            Delete group <strong>{group?.name}</strong>? All robot assignments
            must be removed first.
          </p>
        )}
        {kind === "approve" && (
          <p>
            Approve registration for{" "}
            <strong>
              {request?.displayId} · {request?.robotName}
            </strong>
            ? Identity verification and certificate issuance are separate steps.
          </p>
        )}
        {kind === "reject" && (
          <>
            <p>
              Reject {request?.displayId} · {request?.robotName}?
            </p>
            <label>
              Rejection reason
              <textarea name="reason" required maxLength={500} />
            </label>
          </>
        )}
        {kind === "resubmit" && (
          <p>
            Submit the current profile of {robot?.displayId} for review again?
          </p>
        )}
        {kind === "verify" && (
          <>
            <p>
              DEMO only: records a synthetic identity verification for{" "}
              {robot?.displayId}. No physical device is verified.
            </p>
            <label>
              Evidence reference
              <input
                name="evidenceReference"
                required
                maxLength={500}
                placeholder="DEMO inspection reference"
              />
            </label>
          </>
        )}
        {kind === "certificate" && (
          <p>
            Queue a DEMO certificate{" "}
            {robot?.certificate.status === "missing" ? "issuance" : "rotation"}{" "}
            for <strong>{robot?.displayId}</strong>? This does not secure a real
            device. Completion is confirmed by the API worker.
          </p>
        )}
        {kind === "import" && (
          <>
            <p>
              UTF-8 CSV, maximum 2 MB and 1,000 rows. Preview writes no robots.
            </p>
            <a
              download="robot-import-template.csv"
              href={
                "data:text/csv;charset=utf-8," +
                encodeURIComponent(
                  "name,serial,modelId,ownerId,siteId,tags\r\n",
                )
              }
            >
              Download CSV template
            </a>
            <label>
              CSV file
              <input
                type="file"
                accept=".csv,text/csv"
                disabled={busy}
                onChange={(e) => {
                  setFile(e.target.files?.[0]);
                  setPreview(undefined);
                  setError(undefined);
                }}
              />
            </label>
            {preview && (
              <>
                <h3>
                  {preview.rowCount} rows · {preview.errors.length} errors
                </h3>
                <p>Expires {new Date(preview.expiresAt).toLocaleString()}.</p>
                <div className={s.preview}>
                  {preview.errors.map((e, i) => (
                    <p key={i}>
                      Row {e.row}
                      {e.column ? `, ${e.column}` : ""}: {e.message}
                    </p>
                  ))}
                  <table>
                    <thead>
                      <tr>
                        <th>Row</th>
                        <th>Name</th>
                        <th>Serial</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((row, i) => (
                        <tr key={i}>
                          <td>{i + 2}</td>
                          <td>{row.name}</td>
                          <td>{row.serial}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
        {results.map((result) => (
          <p key={result}>{result}</p>
        ))}
        <footer className={s.dialogActions}>
          <Button disabled={busy} onClick={close}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={
              busy ||
              (kind === "import" && !!preview?.errors.length) ||
              results.length > 0
            }
          >
            {busy
              ? "Working…"
              : kind === "import"
                ? preview
                  ? "Confirm import"
                  : "Preview CSV"
                : [
                      "archive",
                      "deleteGroup",
                      "approve",
                      "reject",
                      "certificate",
                      "resubmit",
                    ].includes(kind)
                  ? "Confirm"
                  : "Save"}
          </Button>
        </footer>
      </form>
    </Modal>
  );
}
