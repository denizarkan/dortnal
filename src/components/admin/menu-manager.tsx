"use client";
import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { createTranslator, useTranslations } from "next-intl";
import { ArrowDown, ArrowLeft, ArrowUp, ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import en from "@/i18n/locales/en.json";
import { formatPrice, parsePrice } from "@/lib/events/model";
import { menuCommandAction, saveMenuCategoryAction, saveMenuItemAction, saveMenuMainCategoryAction } from "@/lib/menu/actions";
import type { MenuCategory, MenuCommand, MenuErrorCode, MenuItem, MenuMainCategory, MenuResult, MenuState, PriceOption } from "@/lib/menu/model";
import base from "./admin.module.css";
import styles from "./menu-admin.module.css";

const english = createTranslator({ locale: "en", messages: en, namespace: "MenuAdmin" });
const ITEMS_PER_PAGE = 20;
type Tab = "item" | "mainCategory" | "category";
type Editor =
  | { entity: "mainCategory"; record?: MenuMainCategory }
  | { entity: "category"; record?: MenuCategory }
  | { entity: "item"; record?: MenuItem };
type Submission = (operation: () => Promise<MenuResult>, close?: boolean) => Promise<void>;
const ordered = <T extends { sortOrder: number; id: string }>(records: T[]) => [...records].sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));

export function MenuManager({ initialMenu }: { initialMenu: MenuState }) {
  const t = useTranslations("MenuAdmin");
  const [menu, setMenu] = useState(initialMenu);
  const [tab, setTab] = useState<Tab>("item");
  const [categoryId, setCategoryId] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<MenuErrorCode | null>(null);
  const [saved, setSaved] = useState(false);
  const mainCategories = ["food", "drinks"].flatMap(group => ordered(menu.mainCategories.filter(mc => mc.group === group)));
  const categories = ["food", "drinks"].flatMap(group => ordered(menu.categories.filter(category => category.group === group)));
  const mainCategoryMap = new Map(mainCategories.map(mc => [mc.id, mc]));

  const submit: Submission = async (operation, close = false) => {
    setPending(true); setError(null); setSaved(false);
    try {
      const result = await operation();
      if (result.ok) {
        setMenu(result.menu);
        setCategoryId(current => result.menu.categories.some(category => category.id === current) ? current : "");
        setSaved(true);
        if (close) setEditor(null);
      } else setError(result.error);
    } catch { setError("storage"); }
    finally { setPending(false); }
  };
  function open(value: Editor) { setError(null); setSaved(false); setEditor(value); }
  function command(value: MenuCommand) { void submit(() => menuCommandAction(value)); }
  const feedback = <>{error && <p role="alert" className={base.error}>{t(`errors.${error}`)}</p>}{saved && <p role="status" className={base.success}>{t("saved")}</p>}</>;

  if (editor) return <>
    {editor.entity === "mainCategory"
      ? <MainCategoryEditor key={editor.record?.id ?? "new-main-category"} record={editor.record} pending={pending} submit={submit} close={() => { setEditor(null); setError(null); }} feedback={feedback} />
      : editor.entity === "category"
        ? <CategoryEditor key={editor.record?.id ?? "new-category"} record={editor.record} mainCategories={mainCategories} pending={pending} submit={submit} close={() => { setEditor(null); setError(null); }} feedback={feedback} />
        : <ItemEditor key={editor.record?.id ?? "new-item"} record={editor.record} categories={categories} initialCategory={categoryId} pending={pending} submit={submit} close={() => { setEditor(null); setError(null); }} feedback={feedback} />}
  </>;

  const allRecords = tab === "mainCategory"
    ? mainCategories
    : tab === "category"
      ? categories
      : categories
          .flatMap(category => ordered(menu.items.filter(item => item.categoryId === category.id)))
          .filter(item => (!categoryId || item.categoryId === categoryId) && `${item.nameTr} ${item.nameEn} ${item.descriptionTr}`.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));

  const totalPages = tab === "item" ? Math.max(1, Math.ceil(allRecords.length / ITEMS_PER_PAGE)) : 1;
  const currentPage = Math.min(page, totalPages);
  const startIndex = tab === "item" ? (currentPage - 1) * ITEMS_PER_PAGE : 0;
  const records = tab === "item" ? allRecords.slice(startIndex, startIndex + ITEMS_PER_PAGE) : allRecords;
  const addLabel = tab === "mainCategory" ? t("addMainCategory") : tab === "category" ? t("addCategory") : t("addItem");

  return <div className={styles.manager}>
    <div className={`${base.pageHeading} ${base.editorHeading}`}>
      <div><h1>{t("totalItems", { count: menu.items.length })}</h1></div>
      <button
        type="button"
        className={`${base.primary} ${base.addAction}`}
        onClick={() => open(tab === "mainCategory" ? { entity: "mainCategory" } : tab === "category" ? { entity: "category" } : { entity: "item" })}
        disabled={pending || (tab === "item" && !categories.length)}
      >
        <Plus size={24} strokeWidth={2.25} aria-hidden="true" />
        {addLabel}
      </button>
    </div>
    {feedback}
    <div className={base.listPanel}>
      <div className={base.toolbar}>
        <div className={`${base.filters} ${styles.tabs}`}>
          {(["item", "mainCategory", "category"] as const).map(entity => (
            <button key={entity} type="button" aria-pressed={tab === entity} onClick={() => { setTab(entity); setPage(1); }}>
              {t(entity === "item" ? "items" : entity === "mainCategory" ? "mainCategories" : "categories")}
            </button>
          ))}
        </div>
        {tab === "item" && <div className={styles.tools}>
          <select aria-label={t("category")} value={categoryId} onChange={event => { setCategoryId(event.target.value); setPage(1); }}>
            <option value="">{t("allCategories")}</option>
            {categories.map(category => <option value={category.id} key={category.id}>{category.nameTr}</option>)}
          </select>
          <label className={base.search}>
            <Search size={17} />
            <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder={t("search")} aria-label={t("search")} />
          </label>
        </div>}
      </div>
      {!records.length && <div className={base.empty}>
        <p>{t(tab === "item" && !categories.length ? "noCategories" : tab === "item" && (query || categoryId) ? "noResults" : "empty")}</p>
        {!menu.mainCategories.length && !menu.categories.length && !menu.items.length && <>
          <button className={base.secondary} disabled={pending} onClick={() => command({ type: "import" })}>{t("importSource")}</button>
          <p>{t("importHint")}</p>
        </>}
      </div>}
      {records.map(record => {
        if (tab === "item") {
          const item = record as MenuItem;
          const peers = ordered(menu.items.filter(entry => entry.categoryId === item.categoryId));
          const index = peers.findIndex(entry => entry.id === item.id);
          const identity = { entity: "item" as const, id: item.id, version: item.version };
          return <div className={styles.row} key={item.id}>
            <div className={`${styles.identity} ${styles.itemIdentity}`}>
              <button type="button" className={styles.name} disabled={pending} onClick={() => open({ entity: "item", record: item })}>{item.nameTr}</button>
              <small className={styles.price}>{item.variants.map(option => `${option.labelTr ? `${option.labelTr}: ` : ""}${formatPrice(option.priceKurus, "tr")}`).join(" · ")}</small>
            </div>
            <div className={styles.visibility}>
              <button type="button" role="switch" aria-checked={item.visible} aria-label={t("visibilityLabel", { name: item.nameTr })} title={t(item.visible ? "visibleStatus" : "hiddenStatus")} className={base.switch} disabled={pending} onClick={() => command({ ...identity, type: "visibility", visible: !item.visible })}><span /></button>
            </div>
            <div className={styles.actions}>
              <button className={base.iconButton} title={t("moveUp")} aria-label={`${item.nameTr}: ${t("moveUp")}`} disabled={pending || index === 0} onClick={() => command({ ...identity, type: "move", direction: -1 })}><ArrowUp size={17} /></button>
              <button className={base.iconButton} title={t("moveDown")} aria-label={`${item.nameTr}: ${t("moveDown")}`} disabled={pending || index === peers.length - 1} onClick={() => command({ ...identity, type: "move", direction: 1 })}><ArrowDown size={17} /></button>
              <button className={base.iconButton} title={t("edit")} aria-label={`${item.nameTr}: ${t("edit")}`} disabled={pending} onClick={() => open({ entity: "item", record: item })}><Pencil size={17} /></button>
              <button className={base.iconButton} title={t("delete")} aria-label={`${item.nameTr}: ${t("delete")}`} disabled={pending} onClick={() => { if (window.confirm(t("deleteConfirm", { name: item.nameTr }))) command({ ...identity, type: "delete" }); }}><Trash2 size={17} /></button>
            </div>
          </div>;
        }
        if (tab === "mainCategory") {
          const mc = record as MenuMainCategory;
          const peers = ordered(mainCategories.filter(entry => entry.group === mc.group));
          const index = peers.findIndex(entry => entry.id === mc.id);
          const identity = { entity: "mainCategory" as const, id: mc.id, version: mc.version };
          const subCount = categories.filter(entry => entry.mainCategoryId === mc.id).length;
          return <div className={styles.row} key={mc.id}>
            <div className={`${styles.identity} ${styles.mainCategoryIdentity}`}>
              {mc.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mc.imageUrl} alt="" className={styles.mainCategoryThumb} />
              )}
              <div className={styles.mainCategoryCopy}>
                <button type="button" className={styles.name} disabled={pending} onClick={() => open({ entity: "mainCategory", record: mc })}>{mc.nameTr}</button>
                <p>{`${t(mc.group)} · ${t("subcategoryCount", { count: subCount })}`}</p>
              </div>
            </div>
            <div className={styles.visibility}>
              <button type="button" role="switch" aria-checked={mc.visible} aria-label={t("visibilityLabel", { name: mc.nameTr })} title={t(mc.visible ? "visibleStatus" : "hiddenStatus")} className={base.switch} disabled={pending} onClick={() => command({ ...identity, type: "visibility", visible: !mc.visible })}><span /></button>
            </div>
            <div className={styles.actions}>
              <button className={base.iconButton} title={t("moveUp")} aria-label={`${mc.nameTr}: ${t("moveUp")}`} disabled={pending || index === 0} onClick={() => command({ ...identity, type: "move", direction: -1 })}><ArrowUp size={17} /></button>
              <button className={base.iconButton} title={t("moveDown")} aria-label={`${mc.nameTr}: ${t("moveDown")}`} disabled={pending || index === peers.length - 1} onClick={() => command({ ...identity, type: "move", direction: 1 })}><ArrowDown size={17} /></button>
              <button className={base.iconButton} title={t("edit")} aria-label={`${mc.nameTr}: ${t("edit")}`} disabled={pending} onClick={() => open({ entity: "mainCategory", record: mc })}><Pencil size={17} /></button>
              <button className={base.iconButton} title={t("delete")} aria-label={`${mc.nameTr}: ${t("delete")}`} disabled={pending} onClick={() => { if (window.confirm(t("deleteConfirm", { name: mc.nameTr }))) command({ ...identity, type: "delete" }); }}><Trash2 size={17} /></button>
            </div>
          </div>;
        }
        const category = record as MenuCategory;
        const peers = ordered(categories.filter(entry => entry.group === category.group));
        const index = peers.findIndex(entry => entry.id === category.id);
        const identity = { entity: "category" as const, id: category.id, version: category.version };
        const parentMain = category.mainCategoryId ? mainCategoryMap.get(category.mainCategoryId) : undefined;
        return <div className={styles.row} key={category.id}>
          <div className={styles.identity}>
            <button type="button" className={styles.name} disabled={pending} onClick={() => open({ entity: "category", record: category })}>{category.nameTr}</button>
            <p>{`${parentMain ? `${parentMain.nameTr} · ` : ""}${t(category.group)} · ${t("count", { count: menu.items.filter(entry => entry.categoryId === category.id).length })}`}</p>
          </div>
          <div className={styles.visibility}>
            <button type="button" role="switch" aria-checked={category.visible} aria-label={t("visibilityLabel", { name: category.nameTr })} title={t(category.visible ? "visibleStatus" : "hiddenStatus")} className={base.switch} disabled={pending} onClick={() => command({ ...identity, type: "visibility", visible: !category.visible })}><span /></button>
          </div>
          <div className={styles.actions}>
            <button className={base.iconButton} title={t("moveUp")} aria-label={`${category.nameTr}: ${t("moveUp")}`} disabled={pending || index === 0} onClick={() => command({ ...identity, type: "move", direction: -1 })}><ArrowUp size={17} /></button>
            <button className={base.iconButton} title={t("moveDown")} aria-label={`${category.nameTr}: ${t("moveDown")}`} disabled={pending || index === peers.length - 1} onClick={() => command({ ...identity, type: "move", direction: 1 })}><ArrowDown size={17} /></button>
            <button className={base.iconButton} title={t("edit")} aria-label={`${category.nameTr}: ${t("edit")}`} disabled={pending} onClick={() => open({ entity: "category", record: category })}><Pencil size={17} /></button>
            <button className={base.iconButton} title={t("delete")} aria-label={`${category.nameTr}: ${t("delete")}`} disabled={pending} onClick={() => { if (window.confirm(t("deleteConfirm", { name: category.nameTr }))) command({ ...identity, type: "delete" }); }}><Trash2 size={17} /></button>
          </div>
        </div>;
      })}
      {tab === "item" && totalPages > 1 && <nav className={styles.pagination} aria-label={t("pagination")}>
        <span className={styles.paginationRange}>
          {t("pageRange", { start: startIndex + 1, end: Math.min(startIndex + ITEMS_PER_PAGE, allRecords.length), total: allRecords.length })}
        </span>
        <div className={styles.paginationControls}>
          <button type="button" className={base.secondary} disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} aria-label={t("previousPage")}>
            <ChevronLeft size={18} aria-hidden="true" />{t("previousPage")}
          </button>
          <span className={styles.pageIndicator}>{t("pageOf", { page: currentPage, total: totalPages })}</span>
          <button type="button" className={base.secondary} disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} aria-label={t("nextPage")}>
            {t("nextPage")}<ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </nav>}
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
    <div className={base.savebar}><p>{t("liveNotice")}</p><div className={styles.savebarActions}><button type="button" disabled={pending} className={base.secondary} onClick={leave}>{t("cancel")}</button><button className={base.primary} disabled={pending}>{t(pending ? "saving" : "save")}</button></div></div>
  </form>;
}

function MainCategoryEditor({ record, pending, submit, close, feedback }: { record?: MenuMainCategory; pending: boolean; submit: Submission; close: () => void; feedback: ReactNode }) {
  const t = useTranslations("MenuAdmin");
  const [imageUrl, setImageUrl] = useState(record?.imageUrl ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) { setPreviewUrl(null); return; }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  }

  function removeImage() {
    setSelectedFile(null);
    setImageUrl("");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const data = new FormData();
    data.set("mainCategory", JSON.stringify({
      ...(record ? { id: record.id, version: record.version } : {}),
      group: fields.get("group"),
      nameTr: fields.get("nameTr"),
      nameEn: fields.get("nameEn"),
      descriptionTr: fields.get("descriptionTr"),
      descriptionEn: fields.get("descriptionEn"),
      imageUrl,
      visible: fields.get("visible") === "on",
    }));
    if (selectedFile) data.set("image", selectedFile);
    void submit(() => saveMenuMainCategoryAction(data), true);
  }

  const shownImage = previewUrl ?? imageUrl;

  return <EditorFrame title={t(record ? "editMainCategory" : "addMainCategoryTitle")} pending={pending} submit={save} close={close} feedback={feedback}>
    <div className={base.formColumns}>
      <div className={base.formMain}>
        <div className={base.formCard}>
          <label className={base.field}>{t("group")}
            <select name="group" defaultValue={record?.group ?? "food"}>
              <option value="food">{t("food")}</option>
              <option value="drinks">{t("drinks")}</option>
            </select>
          </label>
          <div className={base.languageColumns}>
            {(["Tr", "En"] as const).map(language => (
              <div key={language} lang={language === "Tr" ? "tr" : "en"}>
                <p className={base.languageLabel}>{language === "Tr" ? "Türkçe" : "English"}</p>
                <label className={base.field}>
                  {language === "Tr" ? t("mainCategoryName") : english("mainCategoryName")}
                  <input required maxLength={180} name={`name${language}`} defaultValue={record?.[`name${language}`] ?? ""} />
                </label>
                <label className={base.field}>
                  {language === "Tr" ? t("description") : english("description")}
                  <textarea maxLength={5000} name={`description${language}`} defaultValue={record?.[`description${language}`] ?? ""} />
                </label>
              </div>
            ))}
          </div>
          <label className={base.checkbox}><input type="checkbox" name="visible" defaultChecked={record?.visible ?? true} />{t("visible")}</label>
        </div>
      </div>
      <div className={base.formAside}>
        <div className={base.formCard}>
          <div className={styles.imagePreview}>
            {shownImage
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={shownImage} alt={record?.nameTr ?? ""} />
              : <span>{t("noImage")}</span>}
          </div>
          <label className={base.field}>
            {t("mainCategoryImage")}
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} />
            <small>{t("mainCategoryImageHint")}</small>
          </label>
          {shownImage && (
            <button data-dirty type="button" className={base.secondary} onClick={removeImage}>{t("removeImage")}</button>
          )}
        </div>
      </div>
    </div>
  </EditorFrame>;
}

function CategoryEditor({ record, mainCategories, pending, submit, close, feedback }: { record?: MenuCategory; mainCategories: MenuMainCategory[]; pending: boolean; submit: Submission; close: () => void; feedback: ReactNode }) {
  const t = useTranslations("MenuAdmin");
  const [group, setGroup] = useState<"food" | "drinks">(record?.group ?? "food");
  const [mainCategoryId, setMainCategoryId] = useState<string>(record?.mainCategoryId ?? "");
  const groupMainCategories = mainCategories.filter(mc => mc.group === group);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const selectedMainId = data.get("mainCategoryId");
    void submit(() => saveMenuCategoryAction({
      ...(record ? { id: record.id, version: record.version } : {}),
      ...Object.fromEntries(["nameTr", "nameEn", "noteTr", "noteEn", "group"].map(key => [key, data.get(key)])),
      descriptionTr: record?.descriptionTr ?? "",
      descriptionEn: record?.descriptionEn ?? "",
      mainCategoryId: typeof selectedMainId === "string" && selectedMainId ? selectedMainId : null,
      visible: data.get("visible") === "on",
    }), true);
  }
  return <EditorFrame title={t(record ? "editCategory" : "addCategoryTitle")} pending={pending} submit={save} close={close} feedback={feedback}>
    <div className={base.formCard}>
      <div className={styles.categorySelectRow}>
        <label className={base.field}>{t("group")}
          <select name="group" value={group} onChange={event => {
            const nextGroup = event.target.value as "food" | "drinks";
            setGroup(nextGroup);
            if (!mainCategories.some(mc => mc.id === mainCategoryId && mc.group === nextGroup)) setMainCategoryId("");
          }}>
            <option value="food">{t("food")}</option>
            <option value="drinks">{t("drinks")}</option>
          </select>
        </label>
        <label className={base.field}>{t("mainCategory")}
          <select name="mainCategoryId" value={mainCategoryId} onChange={event => setMainCategoryId(event.target.value)}>
            <option value="">{t("noMainCategory")}</option>
            {groupMainCategories.map(mc => <option key={mc.id} value={mc.id}>{mc.nameTr}{mc.visible ? "" : ` (${t("hiddenStatus")})`}</option>)}
          </select>
        </label>
      </div>
      <div className={base.languageColumns}>{(["Tr", "En"] as const).map(language => <div key={language} lang={language === "Tr" ? "tr" : "en"}><p className={base.languageLabel}>{language === "Tr" ? "Türkçe" : "English"}</p><label className={base.field}>{language === "Tr" ? t("categoryName") : english("categoryName")}<input required maxLength={180} name={`name${language}`} defaultValue={record?.[`name${language}`] ?? ""} /></label><label className={base.field}>{language === "Tr" ? t("note") : english("note")}<textarea maxLength={5000} name={`note${language}`} defaultValue={record?.[`note${language}`] ?? ""} /></label></div>)}</div>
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
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const data = new FormData();
    const prices = (rows: PriceRow[]) => rows.map(row => ({ labelTr: row.labelTr, labelEn: row.labelEn, priceKurus: parsePrice(row.price) }));
    data.set("item", JSON.stringify({ ...(record ? { id: record.id, version: record.version } : {}), ...Object.fromEntries(["categoryId", "nameTr", "nameEn", "descriptionTr", "descriptionEn"].map(key => [key, fields.get(key)])), visible: fields.get("visible") === "on", variants: prices(variants), extras: prices(extras) }));
    void submit(() => saveMenuItemAction(data), true);
  }
  return <EditorFrame title={t(record ? "editItem" : "addItemTitle")} pending={pending} submit={save} close={close} feedback={feedback}>
    <div className={base.formMain}><div className={base.formCard}>
      <label className={base.field}>{t("category")}<select required name="categoryId" defaultValue={record?.categoryId ?? (initialCategory || categories[0]?.id)}>{categories.map(category => <option key={category.id} value={category.id}>{category.nameTr}{category.visible ? "" : ` (${t("hiddenStatus")})`}</option>)}</select></label>
      <div className={base.languageColumns}>{(["Tr", "En"] as const).map(language => <div key={language} lang={language === "Tr" ? "tr" : "en"}><p className={base.languageLabel}>{language === "Tr" ? "Türkçe" : "English"}</p><label className={base.field}>{language === "Tr" ? t("name") : english("name")}<input required maxLength={180} name={`name${language}`} defaultValue={record?.[`name${language}`] ?? ""} /></label><label className={base.field}>{language === "Tr" ? t("description") : english("description")}<textarea maxLength={5000} name={`description${language}`} defaultValue={record?.[`description${language}`] ?? ""} /></label></div>)}</div>
      <label className={base.checkbox}><input type="checkbox" name="visible" defaultChecked={record?.visible ?? true} />{t("visible")}</label>
    </div><div className={base.formCard}><PriceEditor rows={variants} setRows={setVariants} /><PriceEditor rows={extras} setRows={setExtras} extra /></div>
    </div>
  </EditorFrame>;
}
