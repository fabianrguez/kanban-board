export interface Labels {
  save: string;
  add: string;
  cancel: string;
  addCard: string;
  addColumn: string;
  emptyColumn: string;
  cardTitle: string;
  newCardTitle: string;
  newCardPlaceholder: string;
  columnTitle: string;
  newColumnTitle: string;
  newColumnPlaceholder: string;
  editCard: (title: string) => string;
  removeCard: (title: string) => string;
  renameColumn: (title: string) => string;
  removeColumn: (title: string) => string;
}

export const defaultLabels: Labels = {
  save: "Save",
  add: "Add",
  cancel: "Cancel",
  addCard: "+ Add card",
  addColumn: "+ Add column",
  emptyColumn: "No cards",
  cardTitle: "Card title",
  newCardTitle: "New card title",
  newCardPlaceholder: "Card title",
  columnTitle: "Column title",
  newColumnTitle: "New column title",
  newColumnPlaceholder: "Column title",
  editCard: (t) => `Edit ${t}`,
  removeCard: (t) => `Delete ${t}`,
  renameColumn: (t) => `Rename column ${t}`,
  removeColumn: (t) => `Delete column ${t}`,
};

