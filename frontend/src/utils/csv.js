const escapeCell = (value) => {
  const text =
    value === null || value === undefined ? "" : String(value);

  return `"${text.replace(/"/g, '""')}"`;
};

export const downloadCsv = (filename, rows, columns) => {
  if (!rows || rows.length === 0) {
    return;
  }

  const selectedColumns = columns || Object.keys(rows[0]);

  const lines = [
    selectedColumns.map(escapeCell).join(","),
    ...rows.map((row) =>
      selectedColumns.map((column) => escapeCell(row[column])).join(",")
    ),
  ];

  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
