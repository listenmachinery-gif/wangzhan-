import ExcelJS from "exceljs";

const filePath = process.argv.find((argument) => !argument.startsWith("--") && argument.endsWith(".xlsx"));
if (!filePath) throw new Error("Pass the workbook path: npm run machine-finder:excel:preflight -- /absolute/path/template.xlsx");

const workbook = new ExcelJS.Workbook();
await workbook.xlsx.readFile(filePath);

const requiredHeaders = new Set(["productSlug", "productName"]);
const issues: Array<{ sheet: string; row?: number; severity: "ERROR" | "WARNING"; message: string }> = [];
const sheets = workbook.worksheets.map((worksheet) => {
  const headerValues = worksheet.getRow(1).values;
  const headers = (Array.isArray(headerValues) ? headerValues.slice(1) : []).map((value) => String(value ?? "").trim()).filter(Boolean);
  const missingBaseHeaders = [...requiredHeaders].filter((header) => !headers.includes(header));
  if (missingBaseHeaders.length) issues.push({ sheet: worksheet.name, severity: "WARNING", message: `No standard product mapping columns: ${missingBaseHeaders.join(", ")}. Confirm this sheet is metadata/instructions.` });
  const seen = new Set<string>();
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const values = row.values;
    const key = JSON.stringify(Array.isArray(values) ? values.slice(1) : values);
    if (key === "[]") return;
    if (seen.has(key)) issues.push({ sheet: worksheet.name, row: rowNumber, severity: "WARNING", message: "Duplicate row content." });
    seen.add(key);
  });
  return { name: worksheet.name, rowCount: Math.max(0, worksheet.actualRowCount - 1), headers };
});

if (workbook.worksheets.length !== 12) issues.push({ sheet: "WORKBOOK", severity: "ERROR", message: `Expected 12 worksheets, found ${workbook.worksheets.length}.` });
console.log(JSON.stringify({ mode: "preflight-only", filePath, sheetCount: sheets.length, sheets, issueCount: issues.length, issues }, null, 2));
if (issues.some((issue) => issue.severity === "ERROR")) process.exitCode = 1;
