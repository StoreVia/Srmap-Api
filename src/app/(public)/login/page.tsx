"use client";
import { AuthPanel } from "@/components/page/auth/AuthPanel";
import { ArrowRight, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import Link from 'next/link';
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import usePasswordToggle from "@/hooks/utils/usePasswordToggle";
import { toast } from "@/hooks/utils/useToast";
import { CachedDataPrompt } from "@/components/utils/CachedDataPrompt";
import { useTurnstile } from "@/components/utils/Turnstile";
import { handleRegNumberChange } from "@/shared/utils/functions";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const verification = useTurnstile();
  const passwordToggle = usePasswordToggle();
  const { login, isLoginLoading } = useAuth();
  const { profile } = useLocalStorageContext();

  const [showCachedPrompt, setShowCachedPrompt] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verification.token) {
      toast.error("Please complete the verification.");
      return;
    }
    const result: any = await login(username, password, false, verification.token);
    if (!result?.success) verification.reset();
    const normalizedUsername = username.toUpperCase();
    const localAccount = profile.accounts?.find((a: any) => a.id === normalizedUsername);
    const hasCachedData = result?.hasCachedData || !!localAccount?.data;

    if (result && !result.success && (result.error?.includes("SRM server is unreachable") || result.hasCachedData)) {
      if (hasCachedData) {
        setShowCachedPrompt(true);
      } else {
        toast.error("The student portal is unavailable and there’s no saved data for this account.");
      }
    }
  };

  const handleUseCachedData = async (token?: string) => {
    if (!token) {
      toast.error("Please complete the verification.");
      return;
    }
    setShowCachedPrompt(false);
    await login(username, password, true, token);
  };

  return (
    <AuthPanel title="Welcome back" description="Sign in with your SRM AP student portal credentials. SRMAPI is independent of the university.">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="regNumber">Registration number</Label>
          <Input
            id="regNumber"
            autoComplete="username"
            placeholder="AP24110000000"
            className="h-12 uppercase"
            value={username}
            onChange={(e) => setUsername(handleRegNumberChange(e))}
            required
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/forgot" className="text-sm text-blue-300 hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <Input id="password" type={passwordToggle.inputType} autoComplete="current-password"
              value={password} placeholder="Student portal password" className="h-12 pr-12"
              onChange={(e) => setPassword(e.target.value)} required />
            {passwordToggle.toggleButton}
          </div>
        </div>
        {verification.widget}
        <Button type="submit" size="lg" className="w-full bg-white text-slate-950 disabled:bg-slate-300 disabled:text-slate-900 disabled:opacity-100" disabled={isLoginLoading || !verification.token}>
          {isLoginLoading ? <><Loader2 className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight /></>}
        </Button>
      </form>
      <CachedDataPrompt
        open={showCachedPrompt}
        onOpenChange={setShowCachedPrompt}
        onConfirm={handleUseCachedData}
        onCancel={() => setShowCachedPrompt(false)}
        requireTurnstile={true}
        description="The college portal is currently down, but you have previously logged in. Would you like to view your last updated data?"
      />
    </AuthPanel>
  );
};

export default Login;
