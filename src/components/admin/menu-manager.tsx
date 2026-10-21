"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createTranslator, useTranslations } from "next-intl";
import { ArrowDown, ArrowLeft, ArrowUp, ImagePlus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import en from "@/i18n/locales/en.json";
import { formatPrice, parsePrice } from "@/lib/events/model";
import { menuCommandAction, saveMenuCategoryAction, saveMenuItemAction } from "@/lib/menu/actions";
import type { MenuCategory, MenuCommand, MenuErrorCode, MenuItem, MenuResult, MenuState, PriceOption } from "@/lib/menu/model";
import base from "./admin.module.css";
import styles from "./menu-admin.module.css";

const english = createTranslator({ locale: "en", messages: en, namespace: "MenuAdmin" });
type Editor = { entity: "category"; record?: MenuCategory } | { entity: "item"; record?: MenuItem };
type Submission = (operation: () => Promise<MenuResult>, close?: boolean) => Promise<void>;
const ordered = <T extends { sortOrder: number; id: string }>(records: T[]) => [...records].sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));

export function MenuManager({ initialMenu }: { initialMenu: MenuState }) {
  const t = useTranslations("MenuAdmin");
  const [menu, setMenu] = useState(initialMenu);
  const [tab, setTab] = useState<"item" | "category">("item");
  const [categoryId, setCategoryId] = useState("");
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<MenuErrorCode | null>(null);
  const [saved, setSaved] = useState(false);
  const categories = ["food", "drinks"].flatMap(group => ordered(menu.categories.filter(category => category.group === group)));
  const submit: Submission = async (operation, close = false) => {
    setPending(true); setError(null); setSaved(false);
    try {
      const result = await operation();
      if (result.ok) { setMenu(result.menu); setCategoryId(current => result.menu.categories.some(category => category.id === current) ? current : ""); setSaved(true); if (close) setEditor(null); }
      else setError(result.error);
    } catch { setError("storage"); }
    finally { setPending(false); }
  };
  function open(value: Editor) { setError(null); setSaved(false); setEditor(value); }
  function command(value: MenuCommand) { void submit(() => menuCommandAction(value)); }
  const feedback = <>{error && <p role="alert" className={base.error}>{t(`errors.${error}`)}</p>}{saved && <p role="status" className={base.success}>{t("saved")}</p>}</>;
  if (editor) return <>
    {editor.entity === "category" ? <CategoryEditor key={editor.record?.id ?? "new-category"} record={editor.record} pending={pending} submit={submit} close={() => { setEditor(null); setError(null); }} feedback={feedback} /> : <ItemEditor key={editor.record?.id ?? "new-item"} record={editor.record} categories={categories} initialCategory={categoryId} pending={pending} submit={submit} close={() => { setEditor(null); setError(null); }} feedback={feedback} />}
  </>;
  const records = tab === "category" ? categories : categories.flatMap(category => ordered(menu.items.filter(item => item.categoryId === category.id)))
    .filter(item => (!categoryId || item.categoryId === categoryId) && `${item.nameTr} ${item.nameEn} ${item.descriptionTr}`.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));
  return <div className={styles.manager}>
    <div className={`${base.pageHeading} ${base.editorHeading}`}><div><h1>{t("title")}</h1><p>{t("intro")}</p></div><button type="button" className={base.primary} onClick={() => open(tab === "category" ? { entity: "category" } : { entity: "item" })} disabled={pending || tab === "item" && !categories.length}><Plus size={18} />{t(tab === "category" ? "addCategory" : "addItem")}</button></div>
    {feedback}
    <div className={base.listPanel}>
      <div className={base.toolbar}><div className={base.filters}>{(["item", "category"] as const).map(entity => <button key={entity} type="button" aria-pressed={tab === entity} onClick={() => setTab(entity)}>{t(entity === "item" ? "items" : "categories")}</button>)}</div>
        {tab === "item" && <div className={styles.tools}><select aria-label={t("category")} value={categoryId} onChange={event => setCategoryId(event.target.value)}><option value="">{t("allCategories")}</option>{categories.map(category => <option value={category.id} key={category.id}>{category.nameTr}</option>)}</select><label className={base.search}><Search size={17} /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t("search")} aria-label={t("search")} /></label></div>}
      </div>
      {!records.length && <div className={base.empty}><p>{t(!categories.length ? "noCategories" : query || categoryId ? "noResults" : "empty")}</p>{!menu.categories.length && !menu.items.length && <><button className={base.secondary} disabled={pending} onClick={() => command({ type: "import" })}>{t("importSource")}</button><p>{t("importHint")}</p></>}</div>}
      {records.map(record => {
        const item = "categoryId" in record ? record : null;
        const category = item ? categories.find(entry => entry.id === item.categoryId) : record as MenuCategory;
        const peers = tab === "item" ? ordered(menu.items.filter(entry => entry.categoryId === item!.categoryId)) : ordered(categories.filter(entry => entry.group === category!.group));
        const index = peers.findIndex(entry => entry.id === record.id);
        const identity = { entity: tab, id: record.id, version: record.version };
        return <div className={styles.row} key={record.id}>
          <div className={styles.identity}>{item?.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={item.imageUrl} alt="" width={60} height={60} loading="lazy" />
          )}<div><button type="button" className={styles.name} disabled={pending} onClick={() => open(item ? { entity: "item", record: item } : { entity: "category", record: record as MenuCategory })}>{record.nameTr}</button><p>{item ? `${category?.nameTr}${category?.visible ? "" : ` (${t("hiddenStatus")})`}` : `${t(category!.group)} · ${t("count", { count: menu.items.filter(entry => entry.categoryId === record.id).length })}`}</p>{item && <small>{item.variants.map(option => `${option.labelTr ? `${option.labelTr}: ` : ""}${formatPrice(option.priceKurus, "tr")}`).join(" · ")}</small>}</div></div>
          <div className={styles.visibility}><button type="button" role="switch" aria-checked={record.visible} aria-label={t("visibilityLabel", { name: record.nameTr })} className={base.switch} disabled={pending} onClick={() => command({ ...identity, type: "visibility", visible: !record.visible })}><span /></button><span>{t(record.visible ? "visibleStatus" : "hiddenStatus")}</span></div>
          <div className={styles.actions}>
            <button className={base.iconButton} title={t("moveUp")} aria-label={`${record.nameTr}: ${t("moveUp")}`} disabled={pending || index === 0} onClick={() => command({ ...identity, type: "move", direction: -1 })}><ArrowUp size={17} /></button>
            <button className={base.iconButton} title={t("moveDown")} aria-label={`${record.nameTr}: ${t("moveDown")}`} disabled={pending || index === peers.length - 1} onClick={() => command({ ...identity, type: "move", direction: 1 })}><ArrowDown size={17} /></button>
            <button className={base.iconButton} title={t("edit")} aria-label={`${record.nameTr}: ${t("edit")}`} disabled={pending} onClick={() => open(item ? { entity: "item", record: item } : { entity: "category", record: record as MenuCategory })}><Pencil size={17} /></button>
            <button className={base.iconButton} title={t("delete")} aria-label={`${record.nameTr}: ${t("delete")}`} disabled={pending} onClick={() => { if (window.confirm(t("deleteConfirm", { name: record.nameTr }))) command({ ...identity, type: "delete" }); }}><Trash2 size={17} /></button>
          </div>
        </div>;
      })}
    </div>
  </div>;
}

function EditorFrame({ title, children, pending, submit, close, feedback }: { title: string; children: ReactNode; pending: boolean; submit: (event: FormEvent<HTMLFormElement>) => void; close: () => void; feedback: ReactNode }) {
  const t = useTranslations("MenuAdmin");
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);
  const leave = () => { if (!dirty || window.confirm(t("unsaved"))) close(); };
  return <form className={styles.editor} onSubmit={submit} onChangeCapture={() => setDirty(true)} onClickCapture={event => { if ((event.target as HTMLElement).closest("button[data-dirty]")) setDirty(true); }}>
    <button type="button" className={base.back} disabled={pending} onClick={leave}><ArrowLeft size={16} />{t("back")}</button>
    <div className={`${base.pageHeading} ${base.editorHeading}`}><h1>{title}</h1></div>
    <fieldset className={base.formFieldset} disabled={pending}>{children}</fieldset>
    {feedback}
    <div className={base.savebar}><p>{t("liveNotice")}</p><div className={styles.actions}><button type="button" disabled={pending} className={base.secondary} onClick={leave}>{t("cancel")}</button><button className={base.primary} disabled={pending}>{t(pending ? "saving" : "save")}</button></div></div>
  </form>;
}

function CategoryEditor({ record, pending, submit, close, feedback }: { record?: MenuCategory; pending: boolean; submit: Submission; close: () => void; feedback: ReactNode }) {
  const t = useTranslations("MenuAdmin");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void submit(() => saveMenuCategoryAction({ ...(record ? { id: record.id, version: record.version } : {}), ...Object.fromEntries(["nameTr", "nameEn", "descriptionTr", "descriptionEn", "noteTr", "noteEn", "group"].map(key => [key, data.get(key)])), visible: data.get("visible") === "on" }), true);
  }
  return <EditorFrame title={t(record ? "editCategory" : "addCategory")} pending={pending} submit={save} close={close} feedback={feedback}>
    <div className={base.formCard}><label className={base.field}>{t("group")}<select name="group" defaultValue={record?.group ?? "food"}><option value="food">{t("food")}</option><option value="drinks">{t("drinks")}</option></select></label>
      <div className={base.languageColumns}>{(["Tr", "En"] as const).map(language => <div key={language} lang={language === "Tr" ? "tr" : "en"}><p className={base.languageLabel}>{language === "Tr" ? "Türkçe" : "English"}</p><label className={base.field}>{language === "Tr" ? t("categoryName") : english("categoryName")}<input required maxLength={180} name={`name${language}`} defaultValue={record?.[`name${language}`] ?? ""} /></label><label className={base.field}>{language === "Tr" ? t("description") : english("description")}<textarea maxLength={5000} name={`description${language}`} defaultValue={record?.[`description${language}`] ?? ""} /></label><label className={base.field}>{language === "Tr" ? t("note") : english("note")}<textarea maxLength={5000} name={`note${language}`} defaultValue={record?.[`note${language}`] ?? ""} /></label></div>)}</div>
      <label className={base.checkbox}><input type="checkbox" name="visible" defaultChecked={record?.visible ?? true} />{t("visible")}</label>
    </div>
  </EditorFrame>;
}

type PriceRow = { key: string; labelTr: string; labelEn: string; price: string };
const priceRows = (options: PriceOption[]): PriceRow[] => options.map((option, index) => ({ key: `initial-${index}`, labelTr: option.labelTr, labelEn: option.labelEn, price: String(option.priceKurus / 100) }));
function PriceEditor({ rows, setRows, extra = false }: { rows: PriceRow[]; setRows: (rows: PriceRow[]) => void; extra?: boolean }) {
  const t = useTranslations("MenuAdmin");
  const update = (index: number, field: keyof Omit<PriceRow, "key">, value: string) => setRows(rows.map((row, i) => i === index ? { ...row, [field]: value } : row));
  return <section className={styles.priceEditor}><h2>{t(extra ? "extras" : "prices")}</h2><p className={styles.hint}>{t(extra ? "extraHint" : "priceHint")}</p>
    {rows.map((row, index) => <div className={styles.priceRow} key={row.key}>
      <label className={base.field}>{t("priceLabel")}<input value={row.labelTr} maxLength={180} required={extra || rows.length > 1} onChange={event => update(index, "labelTr", event.target.value)} /></label>
      <label className={base.field} lang="en">{english("priceLabel")}<input value={row.labelEn} maxLength={180} required={extra || rows.length > 1} onChange={event => update(index, "labelEn", event.target.value)} /></label>
      <label className={base.field}>{t("price")}<input value={row.price} required inputMode="decimal" pattern="[0-9]{1,7}([.,][0-9]{1,2})?" onChange={event => update(index, "price", event.target.value)} /></label>
      <button data-dirty type="button" className={base.iconButton} disabled={!extra && rows.length === 1} aria-label={t("removeOption", { number: index + 1 })} onClick={() => setRows(rows.filter((_, i) => i !== index))}><X size={18} /></button>
    </div>)}
    <button data-dirty type="button" className={base.secondary} disabled={rows.length >= 20} onClick={() => setRows([...rows, { key: crypto.randomUUID(), labelTr: "", labelEn: "", price: "" }])}><Plus size={16} />{t(extra ? "addExtra" : "addPrice")}</button>
  </section>;
}

function ItemEditor({ record, categories, initialCategory, pending, submit, close, feedback }: { record?: MenuItem; categories: MenuCategory[]; initialCategory: string; pending: boolean; submit: Submission; close: () => void; feedback: ReactNode }) {
  const t = useTranslations("MenuAdmin");
  const [variants, setVariants] = useState(() => priceRows(record?.variants ?? [{ labelTr: "", labelEn: "", priceKurus: 0 }]).map(row => record ? row : { ...row, price: "" }));
  const [extras, setExtras] = useState(() => priceRows(record?.extras ?? []));
  const [imageUrl, setImageUrl] = useState(record?.imageUrl ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [uploadError, setUploadError] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploadError) return;
    const fields = new FormData(event.currentTarget);
    const data = new FormData();
    const prices = (rows: PriceRow[]) => rows.map(row => ({ labelTr: row.labelTr, labelEn: row.labelEn, priceKurus: parsePrice(row.price) }));
    data.set("item", JSON.stringify({ ...(record ? { id: record.id, version: record.version } : {}), ...Object.fromEntries(["categoryId", "nameTr", "nameEn", "descriptionTr", "descriptionEn"].map(key => [key, fields.get(key)])), imageUrl, visible: fields.get("visible") === "on", variants: prices(variants), extras: prices(extras) }));
    if (file) data.set("image", file);
    void submit(() => saveMenuItemAction(data), true);
  }
  return <EditorFrame title={t(record ? "editItem" : "addItem")} pending={pending} submit={save} close={close} feedback={feedback}>
    <div className={base.formColumns}><div className={base.formMain}><div className={base.formCard}>
      <label className={base.field}>{t("category")}<select required name="categoryId" defaultValue={record?.categoryId ?? (initialCategory || categories[0]?.id)}>{categories.map(category => <option key={category.id} value={category.id}>{category.nameTr}{category.visible ? "" : ` (${t("hiddenStatus")})`}</option>)}</select></label>
      <div className={base.languageColumns}>{(["Tr", "En"] as const).map(language => <div key={language} lang={language === "Tr" ? "tr" : "en"}><p className={base.languageLabel}>{language === "Tr" ? "Türkçe" : "English"}</p><label className={base.field}>{language === "Tr" ? t("name") : english("name")}<input required maxLength={180} name={`name${language}`} defaultValue={record?.[`name${language}`] ?? ""} /></label><label className={base.field}>{language === "Tr" ? t("description") : english("description")}<textarea maxLength={5000} name={`description${language}`} defaultValue={record?.[`description${language}`] ?? ""} /></label></div>)}</div>
    </div><div className={base.formCard}><PriceEditor rows={variants} setRows={setVariants} /><PriceEditor rows={extras} setRows={setExtras} extra /></div></div>
      <aside className={base.formAside}><div className={base.formCard}><h2>{t("photo")}</h2><div className={styles.photoPreview}>{preview || imageUrl ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={preview || imageUrl} alt="" width={600} height={600} />
      ) : <ImagePlus size={36} aria-label={t("photoEmpty")} />}</div>
        <label className={base.field}>{t("photo")}<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
          const selected = event.target.files?.[0] ?? null;
          if (selected && (!/^(image\/jpeg|image\/png|image\/webp)$/.test(selected.type) || selected.size > 3 * 1024 * 1024)) { setUploadError(true); setFile(null); setPreview(""); return; }
          setUploadError(false); setFile(selected); setPreview(selected ? URL.createObjectURL(selected) : "");
        }} /><small>{t("photoHint")}</small></label>
        {uploadError && <p className={base.error} role="alert">{t("errors.upload")}</p>}
        {(imageUrl || file) && <button data-dirty type="button" className={base.secondary} onClick={() => { setImageUrl(""); setFile(null); setPreview(""); setUploadError(false); if (fileInput.current) fileInput.current.value = ""; }}>{t("removePhoto")}</button>}
      </div><div className={base.formCard}><label className={base.checkbox}><input type="checkbox" name="visible" defaultChecked={record?.visible ?? true} />{t("visible")}</label></div></aside>
    </div>
  </EditorFrame>;
}
