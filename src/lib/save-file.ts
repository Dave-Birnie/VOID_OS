// Lists and numbers from the admin area, as a file for a spreadsheet or a mailing tool.

// A cell that starts like a formula gets a mark in front, so a spreadsheet shows it and doesn't run it: people type their own names.
const cell = (value: unknown) => {
  let text = String(value ?? "");
  if (typeof value !== "number" && /^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
/** The mark at the start tells spreadsheets how accents are written. */
export const csv = (rows: unknown[][]) => "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";

export function saveFile(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
