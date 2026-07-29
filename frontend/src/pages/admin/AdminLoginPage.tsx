import { useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, DEMO_CREDENTIALS } from "@/services/authService";
import { useStore } from "@/services/store";
import { BrandLogo } from "@/components/BrandLogo";
import { toast } from "sonner";
import { KeyRound } from "lucide-react";

export function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const session = useStore((s) => s.session);
  const navigate = useNavigate();

  useEffect(() => { if (session) navigate("/admin/dashboard"); }, [session, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back");
      navigate("/admin/dashboard");
    } catch (err: any) {
      toast.error(err.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-ink via-ink to-primary-dark p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 block text-center">
          <BrandLogo lightText imgClassName="mx-auto h-10 brightness-0 invert" />
        </Link>
        <div className="rounded-2xl bg-surface p-8 shadow-lift">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><KeyRound className="h-5 w-5" /></div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-ink">Admin sign in</h1>
              <p className="text-xs text-muted-foreground">Access your properties dashboard</p>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="l-email">Email</Label>
              <Input id="l-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="l-pw">Password</Label>
              <Input id="l-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark">
              {loading ? "Signing in…" : "Log In"}
            </Button>
          </form>
          <div className="mt-6 rounded-lg border border-dashed border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <div className="font-semibold text-foreground">Demo credentials</div>
            <div>Email: {DEMO_CREDENTIALS.email}</div>
            <div>Password: {DEMO_CREDENTIALS.password}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
