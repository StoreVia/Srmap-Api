"use client";
import { useTurnstile } from "@/components/utils/Turnstile";
import { AuthPanel } from "@/components/page/auth/AuthPanel";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/utils/useToast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import API from "@/lib/api/axiosClient";
import usePasswordToggle from "@/hooks/utils/usePasswordToggle";
import { handleRegNumberChange } from "@/shared/utils/functions";
import { isValidPassword, getPasswordValidation } from "@/validators/auth/forgot";
import { isValidRegNumber } from "@/validators/auth/login";

const ForgotPassword = () => {
  const [username, setUsername] = useState("");
  const [otp, setOtp] = useState("");
  const passwordToggle = usePasswordToggle();
  const { toast } = useToast();
  const [newPassword, setNewPassword] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const verification = useTurnstile();

  const handleSendOtp = async () => {
    if (!username.trim()) {
      toast({
        title: "Error",
        description: "Please Enter Registration Number.",
        variant: "destructive",
      });
      return;
    }
    const [isValid, errorMessage] = isValidRegNumber(username);
    if (!isValid) {
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
      return false;
    }
    setLoading(true);
    try {
      const response = await API.post("/auth/forgot", { username, type: "initiate", turnstileToken: verification.token });
      if (response.data?.success) {
        toast({ title: "Success", description: "Otp Sent!" });
        setIsOtpSent(true);
      } else {
        toast({
          title: "Error",
          description: "Otp Limit Exceeded, Try Again Tomorrow!",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error Sending Otp, Please Try Again.",
        variant: "destructive",
      });
    } finally {
      verification.reset();
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!otp.trim() || !newPassword.trim()) {
      toast({
        title: "Error",
        description: "Fill Otp And New Password.",
        variant: "destructive",
      });
      return;
    }

    const [isValid, message] = isValidPassword(newPassword);
    if (!isValid) {
      return toast({
        title: "Invalid Password",
        description: message || "Password Must Meet All Requirements Listed.",
        variant: "destructive",
      });
    }

    setLoading(true);
    try {
      const response = await API.post("/auth/forgot", { type: "change", username, newpass: newPassword, otp, turnstileToken: verification.token });
      if (response.data?.success) {
        toast({
          title: "Success",
          description: "Password Changed!",
        });
        router.push("/login");
      } else {
        toast({
          title: "Error",
          description: "Can't Change Password, Check Otp Again!",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error Changing Password, Please Try Again.",
        variant: "destructive",
      });
    } finally {
      verification.reset();
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || !verification.token) return;

    if (!isOtpSent) {
      await handleSendOtp();
    } else {
      await handleChangePassword();
    }
  };

  return (
    <AuthPanel
      title={isOtpSent ? "New password" : "Reset password"}
      description={isOtpSent ? "Enter the one-time code and choose a new password." : "Enter your registration number to receive a one-time code."}
    >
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
            disabled={isOtpSent}
          />
        </div>
        {isOtpSent && (
          <>
            <div className="space-y-2">
              <Label htmlFor="otp">One-time code</Label>
              <Input id="otp" autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value)}
                maxLength={8} placeholder="Enter your code" className="h-12" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">New password</Label>
              <div className="relative">
                <Input id="newPassword" autoComplete="new-password" type={passwordToggle.inputType}
                  value={newPassword} onChange={e => setNewPassword(e.target.value)}
                  placeholder="Enter a new password" className="h-12 pr-12" required />
                {passwordToggle.toggleButton}
              </div>
              {newPassword && (
                <ul className="list-disc space-y-1 pl-4 text-xs">
                  {getPasswordValidation(newPassword).map(rule => (
                    <li key={rule.message} className={rule.isValid ? "text-emerald-300" : "text-destructive"}>{rule.message}</li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
        {verification.widget}
        <Button type="submit" className="w-full bg-white text-slate-950 disabled:bg-slate-300 disabled:text-slate-900 disabled:opacity-100" size="lg" disabled={loading || !verification.token}>
          {loading ? <Loader2 className="animate-spin" /> : null}
          {isOtpSent ? "Change password" : "Send code"}
          {!loading && <ArrowRight />}
        </Button>
        <Link href="/login" className="block text-center text-sm text-blue-300 hover:underline">Back to sign in</Link>
      </form>
    </AuthPanel>
  );
};

export default ForgotPassword;
