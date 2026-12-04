"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Copy,
  RefreshCw,
  Bot as RobotIcon,
  ShieldCheck,
  Users,
  Archive,
  Pencil,
} from "lucide-react";
import {
  type ApiClient,
  type Robot,
  type Audit,
  type Page,
  type Operation,
  useResource,
} from "@/src/lib/api/registry";
import {
  Panel,
  Button,
  Badge,
  Timestamp,
  ErrorBox,
  Loading,
  Empty,
  Pagination,
} from "./ui";
import type { DialogState } from "./RegistryDialog";
import s from "./Registry.module.css";
export function RobotDetail({
  api,
  id,
  tab,
  revision,
  refresh,
  setTab,
  open,
  permissions,
  operationId,
}: {
  api: ApiClient;
  id?: string;
  tab: string;
  revision: number;
  refresh: () => void;
  setTab: (tab: string) => void;
  open: (dialog: DialogState) => void;
  permissions: string[];
  operationId?: string;
}) {
  const detail = useResource<Robot>(api, id ? `/robots/${id}` : null, revision);
  const [historyPage, setHistoryPage] = useState({ id: "", page: 1 });
  const page = historyPage.id === id ? historyPage.page : 1;
  const history = useResource<Page<Audit>>(
    api,
    id
      ? `/audit-events?robotId=${id}&pageSize=${tab === "history" ? 6 : 4}&page=${tab === "history" ? page : 1}`
      : null,
    revision,
  );
  const recent = useResource<Page<Audit>>(
    api,
    id ? `/audit-events?robotId=${id}&pageSize=4&page=1` : null,
    revision,
  );
  const credentials = useResource<{
    certificate: Robot["certificate"];
    operation: Operation | null;
  }>(api, id ? `/robots/${id}/credentials` : null, revision);
  const pending = credentials.data?.operation;
  const activeOpId =
    operationId ??
    (pending && ["queued", "processing"].includes(pending.status)
      ? pending.id
      : undefined);
  const operation = useResource<Operation>(
    api,
    activeOpId ? `/certificate-operations/${activeOpId}` : null,
    0,
    2000,
  );
  const operationStatus = operation.data?.status;
  const operationKey = operation.data?.id;
  useEffect(() => {
    if (operationStatus && ["succeeded", "failed"].includes(operationStatus))
      void Promise.resolve().then(refresh);
  }, [operationKey, operationStatus, refresh]);
  const robot = detail.data;
  const currentOp = operation.data ?? pending;
  const [copied, setCopied] = useState(false);
  const [failedImage, setFailedImage] = useState<string>();
  const can = (permission: string) => permissions.includes(permission);
  if (!id)
    return (
      <Panel title="Robot Identity">
        <Empty>
          Select a robot to inspect its identity, credentials and history.
        </Empty>
      </Panel>
    );
  if (detail.loading || detail.refreshing)
    return (
      <Panel title="Robot Identity">
        <Loading label="Loading robot identity…" />
      </Panel>
    );
  if (!robot)
    return (
      <Panel title="Robot Identity">
        <ErrorBox error={detail.error} retry={refresh} />
      </Panel>
    );
  const certificate = credentials.data?.certificate ?? robot.certificate;
  const busy =
    !!currentOp && ["queued", "processing"].includes(currentOp.status);
  return (
    <div className={s.detailStack}>
      <Panel
        title={`${robot.displayId} — Robot Identity`}
        action={robot.demo && <span className={s.demo}>DEMO</span>}
      >
        <ErrorBox error={detail.error} retry={refresh} />
        <div className={s.identity}>
          <div className={s.art}>
            {robot.imageUrl && failedImage !== robot.imageUrl ? (
              <Image
                unoptimized
                width={180}
                height={165}
                src={robot.imageUrl}
                alt={`${robot.name} robot`}
                onError={() => setFailedImage(robot.imageUrl ?? undefined)}
              />
            ) : (
              <RobotIcon size={86} strokeWidth={1} />
            )}
            <small>
              {robot.imageUrl && failedImage !== robot.imageUrl
                ? "Robot image"
                : "Image unavailable · placeholder"}
            </small>
          </div>
          <dl>
            <dt>Robot ID</dt>
            <dd>{robot.displayId}</dd>
            <dt>Name</dt>
            <dd>{robot.name}</dd>
            <dt>Serial</dt>
            <dd>{robot.serial}</dd>
            <dt>Model</dt>
            <dd>{robot.model.name}</dd>
            <dt>Owner</dt>
            <dd>{robot.owner.name}</dd>
            <dt>Site</dt>
            <dd>
              {robot.site
                ? `${robot.site.plantName} / ${robot.site.lineName}`
                : "Unassigned"}
            </dd>
            <dt>Capability</dt>
            <dd>
              {robot.capabilities.length
                ? robot.capabilities.map((c) => c.label).join(", ")
                : "None declared"}
            </dd>
            <dt>Tags</dt>
            <dd>
              {robot.tags.length
                ? robot.tags.map((tag) => (
                    <span key={tag} className={s.tag}>
                      {tag}
                    </span>
                  ))
                : "None"}
            </dd>
          </dl>
        </div>
        <nav className={s.tabs} aria-label="Robot detail tabs">
          {["identity", "credentials", "history"].map((t) => (
            <button
              key={t}
              aria-current={tab === t ? "page" : undefined}
              onClick={() => setTab(t)}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </nav>
        {tab === "history" ? (
          <>
            <ErrorBox error={history.error} retry={refresh} />
            <AuditList items={history.data?.items ?? []} />
            {history.data && (
              <Pagination
                page={page}
                pageSize={6}
                total={history.data.total}
                change={(n) => setHistoryPage({ id: id!, page: n })}
              />
            )}
          </>
        ) : (
          <>
            <div className={s.certificate}>
              <header>
                <h3>
                  <ShieldCheck size={18} /> Certificate Status
                </h3>
                <Badge value={certificate.status} />
              </header>
              <ErrorBox error={credentials.error} retry={refresh} />
              <dl>
                <dt>Fingerprint</dt>
                <dd className={s.fingerprint}>
                  {certificate.fingerprint ? (
                    <>
                      <code title={certificate.fingerprint}>
                        {certificate.fingerprint.slice(0, 14)}…
                        {certificate.fingerprint.slice(-8)}
                      </code>
                      <Button
                        variant="icon"
                        aria-label="Copy full fingerprint"
                        onClick={() => {
                          void navigator.clipboard
                            .writeText(certificate.fingerprint!)
                            .then(() => setCopied(true))
                            .catch(() => setCopied(false));
                        }}
                      >
                        <Copy size={14} />
                      </Button>
                      {copied && <small role="status">Copied</small>}
                    </>
                  ) : (
                    "Not issued"
                  )}
                </dd>
                <dt>Expiry date</dt>
                <dd>
                  <Timestamp value={certificate.expiresAt} />
                </dd>
                {tab === "credentials" && (
                  <>
                    <dt>Issued</dt>
                    <dd>
                      <Timestamp value={certificate.issuedAt} />
                    </dd>
                    <dt>Revoked</dt>
                    <dd>
                      <Timestamp value={certificate.revokedAt} />
                    </dd>
                    <dt>Serial</dt>
                    <dd>{certificate.serial ?? "Not available"}</dd>
                    <dt>Issuer</dt>
                    <dd>{certificate.issuerReference ?? "Not configured"}</dd>
                  </>
                )}
              </dl>
              {currentOp && (
                <p className={s.operation} role="status">
                  {currentOp.demo ? "DEMO " : ""}
                  {currentOp.kind} <Badge value={currentOp.status} />
                  {currentOp.errorCode && ` · ${currentOp.errorCode}`}
                </p>
              )}
              <ErrorBox error={operation.error} retry={refresh} />
              {can("manageCertificates") && (
                <Button
                  disabled={
                    !robot.demo ||
                    !robot.onboarding.verifiedAt ||
                    robot.lifecycle === "retired" ||
                    busy
                  }
                  onClick={() => open({ kind: "certificate", robot })}
                >
                  <RefreshCw size={15} />
                  {certificate.status === "missing"
                    ? "Issue Certificate"
                    : "Rotate Certificate"}
                </Button>
              )}
              {!robot.demo && (
                <p>Certificate provider is not configured for live devices.</p>
              )}
              {certificate.demo && (
                <small>
                  DEMO credential. Not trusted by a physical device.
                </small>
              )}
            </div>
            {tab === "identity" && (
              <div className={s.actions}>
                {can("edit") && (
                  <Button
                    variant="primary"
                    disabled={robot.lifecycle === "retired"}
                    onClick={() => open({ kind: "edit", robot })}
                  >
                    <Pencil size={15} />
                    Edit Identity
                  </Button>
                )}
                {can("manageGroups") && (
                  <Button
                    variant="primary"
                    disabled={robot.lifecycle === "retired"}
                    onClick={() => open({ kind: "assign", robot })}
                  >
                    <Users size={15} />
                    Assign Group
                  </Button>
                )}
                {can("archive") && (
                  <Button
                    className={s.danger}
                    disabled={robot.lifecycle === "retired"}
                    onClick={() => open({ kind: "archive", robot })}
                  >
                    <Archive size={15} />
                    Archive Robot
                  </Button>
                )}
              </div>
            )}
          </>
        )}
        <div className={s.detailMeta}>
          <Badge value={robot.lifecycle} />
          <Badge value={robot.connectivity} />
          <span>
            Last seen <Timestamp value={robot.lastSeenAt} />
          </span>
        </div>
        {robot.registrationRequest && (
          <div className={s.registration}>
            <span>
              Registration <Badge value={robot.registrationRequest.status} />
            </span>
            {robot.registrationRequest.reason && (
              <p>{robot.registrationRequest.reason}</p>
            )}
            {robot.registrationRequest.status === "pending" &&
              can("reviewRequests") && (
                <div className={s.actions}>
                  <Button
                    onClick={() =>
                      open({
                        kind: "approve",
                        request: robot.registrationRequest!,
                      })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    onClick={() =>
                      open({
                        kind: "reject",
                        request: robot.registrationRequest!,
                      })
                    }
                  >
                    Reject
                  </Button>
                </div>
              )}
            {robot.registrationRequest.status === "rejected" &&
              robot.lifecycle === "pending" &&
              can("register") && (
                <Button onClick={() => open({ kind: "resubmit", robot })}>
                  Resubmit registration
                </Button>
              )}
          </div>
        )}
      </Panel>
      <Panel
        title="Recent Audit Events"
        action={
          <button className={s.textButton} onClick={() => setTab("history")}>
            View history
          </button>
        }
      >
        <ErrorBox error={recent.error} retry={refresh} />
        {recent.loading ? (
          <Loading label="Loading recent events…" />
        ) : (
          <AuditList items={recent.data?.items ?? []} />
        )}
      </Panel>
      <Panel
        title="Onboarding Steps"
        action={robot.demo && <span className={s.demo}>DEMO</span>}
      >
        <div className={s.onboarding}>
          {[
            ["Identity verified", robot.onboarding.verifiedAt],
            ["Certificate issued", robot.onboarding.certificateIssuedAt],
            ["Assigned to site", robot.onboarding.assignedAt],
          ].map(([label, date]) => (
            <div key={label}>
              {date ? <CheckCircle2 size={26} /> : <Clock size={26} />}
              <strong>{label}</strong>
              <small>{date ? "Completed" : "Pending"}</small>
              {date && (
                <span>
                  <Timestamp value={date} />
                </span>
              )}
            </div>
          ))}
        </div>
        {can("verifyIdentity") && !robot.onboarding.verifiedAt && (
          <Button
            disabled={
              !robot.demo ||
              robot.registrationRequest?.status !== "approved" ||
              robot.lifecycle === "retired"
            }
            onClick={() => open({ kind: "verify", robot })}
          >
            <BadgeCheck size={16} />
            Verify Identity
          </Button>
        )}
        <small className={s.timezone}>
          Times shown in {Intl.DateTimeFormat().resolvedOptions().timeZone}.
          Issuance history does not guarantee current validity.
        </small>
      </Panel>
    </div>
  );
}
export function AuditList({ items }: { items: Audit[] }) {
  return items.length ? (
    <ul className={s.auditList}>
      {items.map((item) => (
        <li key={item.id}>
          <span>
            {item.message}
            <small>
              {item.actorId}
              {item.demo ? " · DEMO" : ""}
            </small>
          </span>
          <Timestamp value={item.occurredAt} />
        </li>
      ))}
    </ul>
  ) : (
    <Empty>No audit events yet.</Empty>
  );
}
