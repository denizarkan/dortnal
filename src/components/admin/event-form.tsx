"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Check, ChevronDown, ImagePlus, Repeat2 } from "lucide-react";
import { adminUrl, eventInputSchema, parsePrice, type EventRecord } from "@/lib/events/model";
import { EVENT_TYPES, eventCatalog, type EventType } from "@/i18n/event-catalog";
import { saveEventAction } from "@/lib/events/actions";
import { inspectMedia, isVideoFile, isVideoPoster, MEDIA_ACCEPT } from "@/lib/events/media";
import { captureVideoPoster } from "@/lib/events/video-poster";
import { EventPoster } from "@/components/site/event-poster";
import { RichTextEditor } from "./rich-text-editor";
import { plainTextToRichText, richTextToPlain } from "@/lib/events/rich-text";
import styles from "./admin.module.css";

export function EventForm({ event, locale }: { event?: EventRecord; locale: string; mode?: "local" | "hosted" }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [weekly, setWeekly] = useState(event?.weekly ?? false);
  const [eventType, setEventType] = useState<EventType>(event?.eventType ?? "longNights");
  const [specialTitle, setSpecialTitle] = useState(event?.eventType === "special" ? event.titleTr : "");
  const [description, setDescription] = useState(() => event?.descriptionRichTr ?? plainTextToRichText(event?.descriptionTr ?? ""));
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [badFields, setBadFields] = useState<string[]>([]);
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState(event?.posterUrl ?? "");
  const [capturedPosterPreview, setCapturedPosterPreview] = useState("");
  const [pending, startTransition] = useTransition();
  const uploadedMedia = useRef<{ file: File; url: string } | null>(null);
  const posterCapture = useRef<{ file: File; promise: Promise<File | null> } | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => { if (capturedPosterPreview.startsWith("blob:")) URL.revokeObjectURL(capturedPosterPreview); }, [capturedPosterPreview]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    const guardLink = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.href === window.location.href) return;
      if (!window.confirm(t("unsaved"))) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guardLink, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", guardLink, true); };
  }, [dirty, t]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  function fieldInvalid(name: string) { return badFields.some(field => field.replace(/^descriptionRich/, "description") === name) || undefined; }
  function submit(form: HTMLFormElement) {
    const formData = new FormData(form);
    const startTime = String(formData.get("startTime") ?? "");
    const endTime = String(formData.get("endTime") ?? "");
    const input = {
      id: event?.id, version: event?.version,
      eventType,
      titleTr: eventType === "special" ? specialTitle : eventCatalog[eventType].tr,
      descriptionTr: richTextToPlain(description), descriptionRichTr: description,
      ...Object.fromEntries(["posterAltTr", "date", "startTime", "endTime"].map(key => [key, String(formData.get(key) ?? "")])),
      posterUrl: event?.posterUrl ?? "", weekly, recurrenceEnabled: event?.recurrenceEnabled ?? true,
      endNextDay: endTime < startTime, priceKurus: parsePrice(String(formData.get("price") ?? "")),
      priceNotes: String(formData.get("priceNotes") ?? ""),
      ticketUrl: String(formData.get("ticketUrl") ?? ""),
    };
    const checked = eventInputSchema.safeParse({ ...input, posterUrl: file ? "/assets/images/upload.png" : input.posterUrl });
    if (!checked.success) { const fields = checked.error.issues.map(issue => String(issue.path[0])); setBadFields(fields); setError(t("errors.invalid")); return; }
    setError(""); setBadFields([]);
    startTransition(async () => {
      try {
        if (file) {
          const media = await inspectMedia(file);
          if (!media) { setError(t("errors.upload")); return; }
          if (uploadedMedia.current?.file !== file) {
            const body = new FormData();
            body.set("poster", file);
            if (media.video) {
              const still = posterCapture.current?.file === file
                ? await posterCapture.current.promise
                : await captureVideoPoster(file).catch(() => null);
              if (still) body.set("posterImage", still);
            }
            const response = await fetch("/api/admin/event-media", { method: "POST", body });
            const uploaded = await response.json();
            if (!response.ok) {
              const code: "unauthorized" | "storage" | "upload" =
                uploaded.error === "unauthorized" ? "unauthorized" : uploaded.error === "storage" ? "storage" : "upload";
              setError(t(`errors.${code}`));
              return;
            }
            uploadedMedia.current = { file, url: uploaded.url };
          }
          input.posterUrl = uploadedMedia.current!.url;
        }
        const payload = new FormData(); payload.set("event", JSON.stringify(input));
        const result = await saveEventAction(payload);
        if (!result.ok) { setBadFields(result.fields ?? []); setError(t(`errors.${result.error}`)); return; }
        setDirty(false); router.push(adminUrl(locale, "?saved=1")); router.refresh();
      } catch { setError(t("errors.storage")); }
    });
  }
  return <>
    <Link href={adminUrl(locale)} className={styles.back}><ArrowLeft size={16} />{t("back")}</Link>
    <div className={`${styles.pageHeading} ${styles.editorHeading}`}><h1>{t(event ? "editEvent" : "newEvent")}</h1></div>
    <form onChange={() => setDirty(true)} onSubmit={e => { e.preventDefault(); submit(e.currentTarget); }}>
      <fieldset disabled={pending} className={styles.formFieldset}>
        <div className={styles.formColumns}>
          <div className={styles.formMain}>
            <section className={styles.formCard}><header><span className={styles.step}>01</span><h2>{t("contentTitle")}</h2></header>
              <div className={styles.field}><div className={styles.selectControl}><select name="eventType" aria-label={t("eventType")} value={eventType} onChange={e => setEventType(e.target.value as EventType)} aria-invalid={fieldInvalid("eventType")}>{EVENT_TYPES.map(type => <option key={type} value={type}>{eventCatalog[type].tr}</option>)}</select><ChevronDown size={18} aria-hidden="true" /></div></div>
              {eventType === "special" && <label className={styles.field}>{t("specialEventName")}<input name="titleTr" required maxLength={160} value={specialTitle} onChange={e => setSpecialTitle(e.target.value)} aria-invalid={fieldInvalid("titleTr")} /></label>}
              <RichTextEditor id="descriptionTr" label={t("description")} language="tr"
                value={description} onChange={value => { setDescription(value); setDirty(true); }} disabled={pending} invalid={fieldInvalid("descriptionTr")} />
            </section>
            <section className={styles.formCard}><header><span className={styles.step}>02</span><h2>{t("schedule")}</h2></header>
              <div className={styles.scheduleFields}><label className={styles.field}>{t("date")}<input type="date" name="date" required min="2020-01-01" max="2100-12-31" defaultValue={event?.date} aria-invalid={fieldInvalid("date")} /></label><label className={styles.field}>{t("startTime")}<input type="time" name="startTime" required defaultValue={event?.startTime ?? "19:00"} /></label><label className={styles.field}>{t("endTime")}<input type="time" name="endTime" required defaultValue={event?.endTime ?? "00:00"} aria-invalid={fieldInvalid("endTime")} /></label></div>
              <div className={styles.repeatBox}><Repeat2 size={22} /><div><label className={styles.checkbox}><input type="checkbox" checked={weekly} onChange={e => setWeekly(e.target.checked)} />{t("repeat")}</label><p>{t("repeatHint")}</p>{weekly && event && !event.recurrenceEnabled && <small>{t("stopped")}</small>}</div></div>
            </section>
          </div>
          <aside className={styles.formAside}>
            <section className={styles.formCard}><header><span className={styles.step}>03</span><h2>{t("posterTitle")}</h2></header>
              <div className={styles.posterPreview}>{preview ? <EventPoster src={preview} poster={capturedPosterPreview || undefined} alt={event?.posterAltTr ?? t("posterTitle")} video={file ? isVideoFile(file) : isVideoPoster(preview)} /> : <ImagePlus size={44} strokeWidth={1} />}</div>
              <label className={styles.field}>{t(preview ? "replacePoster" : "choosePoster")}<input type="file" accept={MEDIA_ACCEPT} required={!event?.posterUrl} onChange={e => { const chosen = e.target.files?.[0]; uploadedMedia.current = null; posterCapture.current = null; setFile(chosen); setPreview(chosen ? URL.createObjectURL(chosen) : event?.posterUrl ?? ""); setCapturedPosterPreview(""); if (chosen && isVideoFile(chosen)) { const promise = captureVideoPoster(chosen).catch(() => null); posterCapture.current = { file: chosen, promise }; promise.then(still => { if (posterCapture.current?.file === chosen && still) setCapturedPosterPreview(URL.createObjectURL(still)); }); } }} aria-invalid={fieldInvalid("posterUrl")} /><small>{t("posterHint")}</small></label>
              <label className={styles.field}>{t("posterAlt")}<input name="posterAltTr" required maxLength={300} defaultValue={event?.posterAltTr} aria-invalid={fieldInvalid("posterAltTr")} /></label>
            </section>
            <section className={styles.formCard}>
              <header><span className={styles.step}>04</span><h2>{t("priceTitle")}</h2></header>
              <label className={styles.field}>{t("price")} <small>{t("optional")}</small><input name="price" inputMode="decimal" placeholder="2500" defaultValue={event?.priceKurus != null ? String(event.priceKurus / 100) : ""} aria-invalid={fieldInvalid("priceKurus")} /><small>{t("priceHint")}</small></label>
              <label className={styles.field}>{t("priceNotes")} <small>{t("optional")}</small><textarea name="priceNotes" rows={4} maxLength={2000} defaultValue={event?.priceNotes ?? ""} aria-invalid={fieldInvalid("priceNotes")} aria-describedby="price-notes-hint" /><small id="price-notes-hint">{t("priceNotesHint")}</small></label>
              <label className={styles.field}>{t("ticketUrl")} <small>{t("optional")}</small><input name="ticketUrl" type="url" maxLength={2048} placeholder="https://" defaultValue={event?.ticketUrl ?? ""} aria-invalid={fieldInvalid("ticketUrl")} /></label>
            </section>
          </aside>
        </div>
      </fieldset>
      <div className={styles.savebar}><div>{error ? <p ref={errorRef} tabIndex={-1} role="alert" className={styles.error}>{error}</p> : <p>{t("liveNotice")}</p>}</div><button className={styles.primary} type="submit" disabled={pending}><Check size={18} />{t(pending ? "saving" : "save")}</button></div>
    </form>
  </>;
}
