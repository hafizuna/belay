import fs from "fs";
import path from "path";

const root = path.resolve("src");

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

function convert(content, filePath) {
  let s = content;

  // Imports
  s = s.replace(/from ["']@tanstack\/react-router["']/g, 'from "react-router-dom"');
  s = s.replace(/,\s*createFileRoute/g, "");
  s = s.replace(/createFileRoute,\s*/g, "");
  s = s.replace(/,\s*notFound/g, "");
  s = s.replace(/notFound,\s*/g, "");
  s = s.replace(/,\s*redirect/g, "");
  s = s.replace(/redirect,\s*/g, "");
  s = s.replace(/useRouterState/g, "useLocation");
  s = s.replace(/\{\s*Outlet,\s*\}/g, '{ Outlet }');

  // Ensure useParams/useSearchParams/useLocation imported when used
  // UseLocation from replacing useRouterState

  // Remove createFileRoute blocks (head meta etc.) — keep component only
  s = s.replace(
    /export const Route = createFileRoute\([^)]*\)\(\{[\s\S]*?component:\s*(\w+),\s*\}\);?\s*/g,
    "",
  );
  // Handle shorthand component: () => ...
  s = s.replace(
    /export const Route = createFileRoute\([^)]*\)\(\{\s*component:\s*\(\)\s*=>\s*<Outlet\s*\/>\s*,?\s*\}\);?\s*/g,
    "",
  );

  // Admin layout special case
  if (filePath.includes("AdminLayout")) {
    s = `import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import { restoreSession } from "@/services/authService";

export function AdminLayout() {
  useEffect(() => {
    restoreSession().catch(() => {});
  }, []);

  return <Outlet />;
}
`;
    return s;
  }

  // Route.useParams() → useParams()
  s = s.replace(/const \{ id \} = Route\.useParams\(\);/g, "const { id } = useParams<{ id: string }>();");
  s = s.replace(/Route\.useParams\(\)/g, "useParams()");
  s = s.replace(/const initial = Route\.useSearch\(\);/g, "const [searchParams] = useSearchParams();\n  const initial = { type: searchParams.get(\"type\") || undefined, area: searchParams.get(\"area\") || undefined, priceMax: searchParams.get(\"priceMax\") || undefined };");

  // useRouterState pathname
  s = s.replace(
    /const pathname = useLocation\(\{\s*select:\s*\(s\)\s*=>\s*s\.location\.pathname\s*\}\);/g,
    "const { pathname } = useLocation();",
  );

  // navigate({ to: "..." }) → navigate("...")
  s = s.replace(/navigate\(\{\s*to:\s*["']([^"']+)["']\s*\}\)/g, 'navigate("$1")');
  s = s.replace(
    /navigate\(\{\s*to:\s*["']\/properties["'],\s*search:\s*\{([^}]+)\}\s*as any\s*,?\s*\}\)/g,
    (_m, body) => {
      // crude: extract type/area/priceMax from body
      return `navigate(\`/properties?\${new URLSearchParams(Object.fromEntries(Object.entries({${body}}).filter(([,v])=>v!=null&&v!==\"\"))).toString()}\`)`;
    },
  );

  // Link with params
  s = s.replace(
    /to=["']\/admin\/properties\/\$id\/edit["']\s+params=\{\{\s*id:\s*([^}]+)\}\}/g,
    'to={`/admin/properties/${$1}/edit`}',
  );
  s = s.replace(
    /to=["']\/properties\/\$id["']\s+params=\{\{\s*id:\s*([^}]+)\}\}/g,
    'to={`/properties/${$1}`}',
  );

  // Link search props → query string
  s = s.replace(
    /to=["']\/properties["']\s+search=\{\{\s*type:\s*["']([^"']+)["']\s*\}\}/g,
    'to="/properties?type=$1"',
  );
  s = s.replace(
    /to=["']\/properties["']\s+search=\{\{\s*type:\s*it\.type\s*\}\s*as any\}/g,
    'to={`/properties?type=${it.type}`}',
  );
  s = s.replace(
    /to=["']\/properties["']\s+search=\{\{\s*type:\s*["'](\w+)["']\s*\}\}/g,
    'to="/properties?type=$1"',
  );

  // FooterLink search
  s = s.replace(
    /search=\{\{\s*type:\s*["']([^"']+)["']\s*\}\}/g,
    // handled via Footer rewrite separately
    'toExtra="$1"',
  );

  // Export page component as named export
  const base = path.basename(filePath, ".tsx");
  // Rename function HomePage already named in some files
  // Export: if function X exists matching expected name from App imports
  
  // Remove unused head/validateSearch leftovers already removed with Route block

  // Add missing imports
  const needs = [];
  if (/\buseParams\b/.test(s) && !/useParams/.test(s.split("\n").find((l) => l.includes("from \"react-router-dom\"")) || "")) {
    needs.push("useParams");
  }
  if (/\buseSearchParams\b/.test(s)) needs.push("useSearchParams");
  if (/\buseLocation\b/.test(s)) needs.push("useLocation");
  if (/\buseNavigate\b/.test(s)) needs.push("useNavigate");
  if (/\bLink\b/.test(s)) needs.push("Link");
  if (/\bOutlet\b/.test(s) && !filePath.includes("AdminLayout")) needs.push("Outlet");
  if (/\bNavigate\b/.test(s)) needs.push("Navigate");

  if (needs.length && /from "react-router-dom"/.test(s)) {
    s = s.replace(
      /import\s*\{([^}]*)\}\s*from\s*"react-router-dom"/,
      (_m, inner) => {
        const existing = new Set(
          inner
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
            .filter((x) => x !== "createFileRoute" && x !== "notFound" && x !== "redirect" && x !== "useRouterState"),
        );
        needs.forEach((n) => existing.add(n));
        // map useLocation if useRouterState was renamed in import incorrectly
        existing.delete("useRouterState");
        return `import { ${[...existing].join(", ")} } from "react-router-dom"`;
      },
    );
  } else if (needs.length) {
    s = `import { ${[...new Set(needs)].join(", ")} } from "react-router-dom";\n` + s;
  }

  // Clean empty import remnants
  s = s.replace(/import\s*\{\s*\}\s*from\s*"react-router-dom";?\n?/g, "");

  // Export named function if not already
  // HomePage in index was function HomePage - check export
  if (!/export function /.test(s) && !/export default/.test(s)) {
    s = s.replace(/^function (\w+)/m, "export function $1");
  }

  // Rename internal component names to match App.tsx imports when needed
  const renameMap = {
    HomePage: "HomePage",
    AboutPage: "AboutPage",
    ContactPage: "ContactPage",
    PropertiesPage: "PropertiesPage",
    PropertyDetailPage: "PropertyDetailPage",
    DetailPage: "PropertyDetailPage",
    LoginPage: "AdminLoginPage",
    Dashboard: "AdminDashboardPage",
    AdminProperties: "AdminPropertiesPage",
    NewProperty: "AdminPropertyNewPage",
    EditProperty: "AdminPropertyEditPage",
    SettingsPage: "AdminSettingsPage",
    ContentPage: "AdminContentPage",
    LeadsPage: "AdminLeadsPage",
  };

  const expected = renameMap[base] ? null : null;
  // Map by filename
  const fileToExport = {
    HomePage: "HomePage",
    AboutPage: "AboutPage",
    ContactPage: "ContactPage",
    PropertiesPage: "PropertiesPage",
    PropertyDetailPage: "PropertyDetailPage",
    AdminLoginPage: "AdminLoginPage",
    AdminDashboardPage: "AdminDashboardPage",
    AdminPropertiesPage: "AdminPropertiesPage",
    AdminPropertyNewPage: "AdminPropertyNewPage",
    AdminPropertyEditPage: "AdminPropertyEditPage",
    AdminSettingsPage: "AdminSettingsPage",
    AdminContentPage: "AdminContentPage",
    AdminLeadsPage: "AdminLeadsPage",
  };
  const want = fileToExport[base];
  if (want) {
    // If DetailPage → PropertyDetailPage
    if (base === "PropertyDetailPage") {
      s = s.replace(/function DetailPage/, "export function PropertyDetailPage");
      s = s.replace(/export function DetailPage/, "export function PropertyDetailPage");
    }
    if (base === "AdminLoginPage") {
      s = s.replace(/function LoginPage/, "export function AdminLoginPage");
      s = s.replace(/export function LoginPage/, "export function AdminLoginPage");
    }
    if (base === "AdminDashboardPage") {
      s = s.replace(/function Dashboard\b/, "export function AdminDashboardPage");
      s = s.replace(/export function Dashboard\b/, "export function AdminDashboardPage");
    }
    if (base === "AdminPropertiesPage") {
      s = s.replace(/function AdminProperties\b/, "export function AdminPropertiesPage");
      s = s.replace(/export function AdminProperties\b/, "export function AdminPropertiesPage");
    }
    if (base === "AdminPropertyNewPage") {
      s = s.replace(/function NewProperty/, "export function AdminPropertyNewPage");
      s = s.replace(/export function NewProperty/, "export function AdminPropertyNewPage");
    }
    if (base === "AdminPropertyEditPage") {
      s = s.replace(/function EditProperty/, "export function AdminPropertyEditPage");
      s = s.replace(/export function EditProperty/, "export function AdminPropertyEditPage");
    }
    if (base === "AdminSettingsPage") {
      s = s.replace(/function SettingsPage/, "export function AdminSettingsPage");
      s = s.replace(/export function SettingsPage/, "export function AdminSettingsPage");
    }
    if (base === "AdminContentPage") {
      s = s.replace(/function ContentPage/, "export function AdminContentPage");
      s = s.replace(/export function ContentPage/, "export function AdminContentPage");
    }
    if (base === "AdminLeadsPage") {
      s = s.replace(/function LeadsPage/, "export function AdminLeadsPage");
      s = s.replace(/export function LeadsPage/, "export function AdminLeadsPage");
    }
    if (["HomePage", "AboutPage", "ContactPage", "PropertiesPage"].includes(base)) {
      s = s.replace(new RegExp(`function ${want}\\b`), `export function ${want}`);
      if (!s.includes(`export function ${want}`)) {
        s = s.replace(new RegExp(`export function ${want}\\b`), `export function ${want}`);
      }
    }
  }

  // Fix duplicate export export
  s = s.replace(/export export function/g, "export function");

  return s;
}

const targets = [
  ...walk(path.join(root, "pages")),
  ...walk(path.join(root, "components")),
  path.join(root, "hooks", "useRequireAuth.ts"),
];

for (const file of targets) {
  const before = fs.readFileSync(file, "utf8");
  if (!before.includes("@tanstack") && !before.includes("createFileRoute") && !before.includes("useRouterState") && !file.includes("pages")) {
    // still convert pages
  }
  const after = convert(before, file);
  fs.writeFileSync(file, after);
  console.log("converted", path.relative(root, file));
}

console.log("done");
