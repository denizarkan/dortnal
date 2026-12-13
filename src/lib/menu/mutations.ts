import { MenuError, normalizeMenuState, type MenuMainCategory, type MenuMutation, type MenuState, type MenuCategory, type MenuItem } from "./model";
import { createSourceMenu } from "./source";

export function applyMenuMutation(menu: MenuState, mutation: MenuMutation, now: string, newId: string): MenuState {
  const state = structuredClone(normalizeMenuState(menu));
  if (mutation.type === "import") {
    if (state.mainCategories.length || state.categories.length || state.items.length) throw new MenuError("notEmpty");
    return createSourceMenu();
  }
  if (mutation.type === "saveMainCategory") {
    const previous = mutation.id ? state.mainCategories.find(record => record.id === mutation.id) : undefined;
    if (mutation.id && !previous) throw new MenuError("missing");
    if (previous && previous.version !== mutation.version) throw new MenuError("conflict");
    const peers = state.mainCategories.filter(record => record.group === mutation.input.group);
    const sameParent = previous && previous.group === mutation.input.group;
    const record: MenuMainCategory = {
      ...mutation.input,
      id: previous?.id ?? newId,
      sortOrder: sameParent ? previous.sortOrder : Math.max(-1, ...peers.map(peer => peer.sortOrder)) + 1,
      version: (previous?.version ?? 0) + 1,
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
    };
    state.mainCategories = [...state.mainCategories.filter(entry => entry.id !== record.id), record];
    if (previous && previous.group !== record.group) {
      for (const category of state.categories) {
        if (category.mainCategoryId === record.id) {
          category.group = record.group;
          category.version++;
          category.updatedAt = now;
        }
      }
    }
    return state;
  }
  if (mutation.type === "saveCategory" || mutation.type === "saveItem") {
    const category = mutation.type === "saveCategory";
    const records = category ? state.categories : state.items;
    const previous = mutation.id ? records.find(record => record.id === mutation.id) : undefined;
    if (mutation.id && !previous) throw new MenuError("missing");
    if (previous && previous.version !== mutation.version) throw new MenuError("conflict");
    if (category && mutation.input.mainCategoryId) {
      const mainCategory = state.mainCategories.find(record => record.id === mutation.input.mainCategoryId);
      if (!mainCategory) throw new MenuError("missing");
      if (mainCategory.group !== mutation.input.group) throw new MenuError("invalid");
    }
    if (!category && !state.categories.some(record => record.id === mutation.input.categoryId)) throw new MenuError("missing");
    const peers = category ? state.categories.filter(record => record.group === mutation.input.group) : state.items.filter(record => record.categoryId === mutation.input.categoryId);
    const sameParent = previous && (category ? (previous as MenuCategory).group === mutation.input.group : (previous as MenuItem).categoryId === mutation.input.categoryId);
    const record = { ...mutation.input, id: previous?.id ?? newId, sortOrder: sameParent ? previous.sortOrder : Math.max(-1, ...peers.map(peer => peer.sortOrder)) + 1, version: (previous?.version ?? 0) + 1, createdAt: previous?.createdAt ?? now, updatedAt: now };
    if (category) state.categories = [...state.categories.filter(entry => entry.id !== record.id), record as MenuCategory];
    else state.items = [...state.items.filter(entry => entry.id !== record.id), record as MenuItem];
    return state;
  }
  const records = mutation.entity === "mainCategory" ? state.mainCategories : mutation.entity === "category" ? state.categories : state.items;
  const record = records.find(entry => entry.id === mutation.id);
  if (!record) throw new MenuError("missing");
  if (record.version !== mutation.version) throw new MenuError("conflict");
  if (mutation.type === "delete") {
    if (mutation.entity === "mainCategory") {
      if (state.categories.some(category => category.mainCategoryId === record.id)) throw new MenuError("mainCategoryNotEmpty");
      state.mainCategories = state.mainCategories.filter(entry => entry.id !== record.id);
    } else if (mutation.entity === "category") {
      if (state.items.some(item => item.categoryId === record.id)) throw new MenuError("categoryNotEmpty");
      state.categories = state.categories.filter(entry => entry.id !== record.id);
    } else state.items = state.items.filter(entry => entry.id !== record.id);
  } else if (mutation.type === "visibility") { record.visible = mutation.visible; record.version++; record.updatedAt = now; }
  else {
    const peers = records.filter(entry =>
      mutation.entity === "mainCategory"
        ? (entry as MenuMainCategory).group === (record as MenuMainCategory).group
        : mutation.entity === "category"
          ? (entry as MenuCategory).group === (record as MenuCategory).group
          : (entry as MenuItem).categoryId === (record as MenuItem).categoryId
    ).sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
    const target = peers[peers.findIndex(entry => entry.id === record.id) + mutation.direction];
    if (target) {
      // Normalize the pair's positions if an older import used equal sort values.
      if (target.sortOrder === record.sortOrder) peers.forEach((peer, index) => { peer.sortOrder = index; });
      [record.sortOrder, target.sortOrder] = [target.sortOrder, record.sortOrder];
      for (const entry of [record, target]) { entry.version++; entry.updatedAt = now; }
    }
  }
  return state;
}
