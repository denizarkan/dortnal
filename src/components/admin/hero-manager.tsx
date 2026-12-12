"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Film, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { inspectMedia, MEDIA_ACCEPT } from "@/lib/events/media";
import { HERO_MEDIA_LIMIT, type HeroMediaRecord, type HeroMediaResult } from "@/lib/hero/model";
import { deleteHeroMediaAction, publishHeroMediaAction, unpublishHeroMediaAction } from "@/lib/hero/actions";
import admin from "./admin.module.css";
import styles from "./hero-admin.module.css";

export function HeroManager({ initialItems }: { initialItems: HeroMediaRecord[] }) {
  const t = useTranslations("HeroAdmin");
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [publishOnUpload, setPublishOnUpload] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const busy = uploading || pending;
  const atLimit = items.length >= HERO_MEDIA_LIMIT;

  function applyResult(result: HeroMediaResult, successMessage: string) {
    if (!result.ok) {
      setNotice("");
      setError(t(`errors.${result.error}`));
      return;
    }
    setError("");
    setItems(result.items);
    setNotice(successMessage);
    router.refresh();
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || atLimit || busy) return;
    setError("");
    setNotice("");
    const inspected = await inspectMedia(file);
    if (!inspected) {
      setError(t("errors.upload"));
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("media", file);
      body.set("label", label.trim());
      body.set("publish", String(publishOnUpload));
      const response = await fetch("/api/admin/hero-media", { method: "POST", body });
      const result = (await response.json()) as HeroMediaResult;
      if (!response.ok || !result.ok) {
        const code = !result.ok ? result.error : "storage";
        setError(t(`errors.${code}`));
        return;
      }
      setItems(result.items);
      setFile(null);
      setLabel("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setNotice(t(publishOnUpload ? "uploadedAndPublished" : "uploaded"));
      router.refresh();
    } catch {
      setError(t("errors.storage"));
    } finally {
      setUploading(false);
    }
  }

  function handlePublish(id: string) {
    setError("");
    setNotice("");
    startTransition(async () => {
      try {
        applyResult(await publishHeroMediaAction(id), t("publishedNotice"));
      } catch {
        setError(t("errors.storage"));
      }
    });
  }

  function handleUnpublish() {
    setError("");
    setNotice("");
    startTransition(async () => {
      try {
        applyResult(await unpublishHeroMediaAction(), t("revertedDefault"));
      } catch {
        setError(t("errors.storage"));
      }
    });
  }

  function handleDelete(item: HeroMediaRecord) {
    if (!window.confirm(t("deleteConfirm"))) return;
    setError("");
    setNotice("");
    startTransition(async () => {
      try {
        applyResult(await deleteHeroMediaAction(item.id), t("deleted"));
      } catch {
        setError(t("errors.storage"));
      }
    });
  }

  return (
    <div className={styles.manager}>
      <div className={admin.pageHeading}>
        <div>
          <p className={admin.eyebrow}>{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
        </div>
      </div>

      {notice && <p className={admin.success} role="status">{notice}</p>}
      {error && <p className={admin.error} role="alert">{error}</p>}

      <section className={styles.uploadCard} aria-labelledby="hero-upload-heading">
        <div className={styles.uploadHeader}>
          <h2 id="hero-upload-heading">{t("uploadTitle")}</h2>
          <span className={styles.counter}>{items.length} / {HERO_MEDIA_LIMIT}</span>
        </div>

        {atLimit ? (
          <p className={admin.error} role="status">{t("limitReached", { max: HERO_MEDIA_LIMIT })}</p>
        ) : (
          <form onSubmit={handleUpload}>
            <fieldset disabled={busy} className={admin.formFieldset}>
              <div className={styles.uploadGrid}>
                <label className={admin.field}>
                  {t("fileLabel")}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={MEDIA_ACCEPT}
                    required
                    onChange={event => setFile(event.target.files?.[0] ?? null)}
                  />
                  <small>{t("fileHint")}</small>
                </label>
                <label className={admin.field}>
                  {t("labelField")}
                  <input
                    type="text"
                    maxLength={160}
                    placeholder={t("labelPlaceholder")}
                    value={label}
                    onChange={event => setLabel(event.target.value)}
                  />
                  <small>{t("labelHint")}</small>
                </label>
              </div>
              <div className={styles.uploadFooter}>
                <label className={admin.checkbox}>
                  <input
                    type="checkbox"
                    checked={publishOnUpload}
                    onChange={event => setPublishOnUpload(event.target.checked)}
                  />
                  {t("publishImmediately")}
                </label>
                <button type="submit" className={admin.primary} disabled={busy || !file}>
                  <Upload size={18} aria-hidden="true" />
                  {t(uploading ? "uploading" : "uploadButton")}
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </section>

      {items.length === 0 ? (
        <div className={admin.listPanel}>
          <div className={admin.empty}>
            <Film size={40} strokeWidth={1.3} aria-hidden="true" />
            <h2>{t("emptyTitle")}</h2>
            <p>{t("emptyBody")}</p>
          </div>
        </div>
      ) : (
        <section aria-label={t("libraryLabel")} className={styles.grid}>
          {items.map(item => (
            <article key={item.id} className={styles.card} data-published={item.published}>
              <div className={styles.preview}>
                {item.mediaKind === "video" ? (
                  <video src={item.mediaUrl} controls muted playsInline preload="metadata" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.mediaUrl} alt={item.label || t("untitled")} loading="lazy" />
                )}
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <h3 className={styles.cardTitle}>{item.label || t("untitled")}</h3>
                  <span className={admin.badge} data-paused={!item.published}>
                    {t(item.published ? "publishedBadge" : "savedBadge")}
                  </span>
                </div>
                <p className={styles.cardMeta}>
                  {item.mediaKind === "video" ? <Film size={15} style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }} aria-hidden="true" /> : <ImageIcon size={15} style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }} aria-hidden="true" />}
                  {t(item.mediaKind === "video" ? "kindVideo" : "kindImage")}
                </p>
                <div className={styles.cardActions}>
                  {item.published ? (
                    <button type="button" className={admin.secondary} disabled={busy} onClick={handleUnpublish}>
                      {t("useDefault")}
                    </button>
                  ) : (
                    <button type="button" className={admin.primary} disabled={busy} onClick={() => handlePublish(item.id)}>
                      <Check size={18} aria-hidden="true" />
                      {t("publish")}
                    </button>
                  )}
                  <button
                    type="button"
                    className={admin.iconButton}
                    disabled={busy}
                    aria-label={t("delete")}
                    title={t("delete")}
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 size={19} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
