/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from "react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Shield, 
  Lock, 
  Mail, 
  Key, 
  CheckCircle2, 
  ArrowRight, 
  Loader2, 
  Terminal,
  Cpu,
  Globe,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

// --- Types ---

type AuthStep = "login" | "otp" | "dashboard";

interface ProtectedData {
  message: string;
  user: string;
  successFlag: string;
}

export default function App() {
  const [step, setStep] = useState<AuthStep>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loginSessionId, setLoginSessionId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [protectedData, setProtectedData] = useState<ProtectedData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- Actions ---

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setLoginSessionId(data.loginSessionId);
        setStep("otp");
        toast.success("OTP generated! Check server logs.");
      } else {
        const message = data.error || (res.status === 401 ? "Invalid email or access key." : "Login failed. Please try again.");
        toast.error(message);
      }
    } catch (err) {
      toast.error("Unable to connect to the authentication server. Please check your network.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginSessionId, otp }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        toast.success("Identity verified successfully.");
        await fetchToken();
      } else {
        const message = data.error || (res.status === 401 ? "The OTP entered is incorrect or has expired." : "Verification failed.");
        toast.error(message);
      }
    } catch (err) {
      toast.error("Network error during verification. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchToken = async () => {
    try {
      const res = await fetch("/auth/token", { method: "POST" });
      const data = await res.json();
      
      if (res.ok) {
        setAccessToken(data.access_token);
        await fetchProtectedData(data.access_token);
      } else {
        const message = data.error || "Failed to establish a secure session token.";
        toast.error(message);
        setStep("login"); // Fallback to login if token fails
      }
    } catch (err) {
      toast.error("Security handshake failed. Please re-authenticate.");
      setStep("login");
    }
  };

  const fetchProtectedData = async (token: string) => {
    try {
      const res = await fetch("/protected", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setProtectedData(data);
        setStep("dashboard");
      } else {
        const message = data.error || (res.status === 403 ? "You do not have permission to access this terminal." : "Access to protected systems denied.");
        toast.error(message);
        setStep("login");
      }
    } catch (err) {
      toast.error("Failed to retrieve encrypted data. Connection lost.");
      setStep("login");
    }
  };

  const reset = () => {
    setStep("login");
    setEmail("");
    setPassword("");
    setOtp("");
    setLoginSessionId("");
    setAccessToken("");
    setProtectedData(null);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/30 overflow-hidden relative">
      <Toaster position="top-center" theme="dark" />
      
      {/* Background 3D-like elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            rotate: [0, 360],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/4 -left-1/4 w-full h-full opacity-20"
        >
          <img 
            src="https://picsum.photos/seed/abstract-3d-1/1200/1200?blur=10" 
            alt="" 
            className="w-full h-full object-cover rounded-full"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <motion.div 
          animate={{ 
            rotate: [360, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/4 -right-1/4 w-full h-full opacity-10"
        >
          <img 
            src="https://picsum.photos/seed/abstract-3d-2/1200/1200?blur=10" 
            alt="" 
            className="w-full h-full object-cover rounded-full"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/80 to-[#050505]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 h-screen flex flex-col items-center justify-center">
        
        <header className="mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-4"
          >
            <Shield className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-mono tracking-widest uppercase opacity-60">Secure Protocol v2.4</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-5xl md:text-7xl font-bold tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/40"
          >
            SILENT SERVER
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/40 max-w-md mx-auto text-sm md:text-base"
          >
            Advanced multi-factor authentication gateway with encrypted session bridging and JWT issuance.
          </motion.p>
        </header>

        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {step === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ type: "spring", damping: 20, stiffness: 100 }}
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold flex items-center gap-2">
                      <Lock className="w-5 h-5 text-orange-500" />
                      Initialize Session
                    </CardTitle>
                    <CardDescription className="text-white/40">
                      Enter your credentials to request an access challenge.
                    </CardDescription>
                  </CardHeader>
                  <form onSubmit={handleLogin}>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-xs uppercase tracking-wider opacity-60">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 w-4 h-4 opacity-40" />
                          <Input 
                            id="email" 
                            type="email" 
                            placeholder="agent@silent.net" 
                            className="bg-white/5 border-white/10 pl-10 focus:ring-orange-500/50"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-xs uppercase tracking-wider opacity-60">Access Key</Label>
                        <div className="relative">
                          <Key className="absolute left-3 top-3 w-4 h-4 opacity-40" />
                          <Input 
                            id="password" 
                            type="password" 
                            placeholder="••••••••" 
                            className="bg-white/5 border-white/10 pl-10 focus:ring-orange-500/50"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold h-12 group" disabled={isLoading}>
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            Generate OTP
                            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </Button>
                    </CardFooter>
                  </form>
                </Card>
              </motion.div>
            )}

            {step === "otp" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold flex items-center gap-2">
                      <Zap className="w-5 h-5 text-orange-500" />
                      Verification Challenge
                    </CardTitle>
                    <CardDescription className="text-white/40">
                      A 6-digit code has been logged to the server console.
                    </CardDescription>
                  </CardHeader>
                  <form onSubmit={handleVerifyOtp}>
                    <CardContent className="space-y-4">
                      <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-start gap-3">
                        <Terminal className="w-5 h-5 text-orange-500 mt-0.5" />
                        <div className="text-xs font-mono text-orange-200/80">
                          <p className="mb-1 opacity-60">SYSTEM LOG:</p>
                          <p>Session ID: <span className="text-white">{loginSessionId.substring(0, 8)}...</span></p>
                          <p>Waiting for OTP input...</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="otp" className="text-xs uppercase tracking-wider opacity-60">One-Time Password</Label>
                        <Input 
                          id="otp" 
                          type="text" 
                          placeholder="000000" 
                          maxLength={6}
                          className="bg-white/5 border-white/10 text-center text-3xl tracking-[1em] font-mono h-16 focus:ring-orange-500/50"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          required
                        />
                      </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-3">
                      <Button className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold h-12" disabled={isLoading}>
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Identity"}
                      </Button>
                      <Button variant="ghost" className="w-full text-white/40 hover:text-white" onClick={() => setStep("login")}>
                        Back to Login
                      </Button>
                    </CardFooter>
                  </form>
                </Card>
              </motion.div>
            )}

            {step === "dashboard" && protectedData && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4">
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 animate-pulse">
                      AUTHENTICATED
                    </Badge>
                  </div>
                  <CardHeader>
                    <div className="w-16 h-16 rounded-2xl bg-orange-500/20 flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-8 h-8 text-orange-500" />
                    </div>
                    <CardTitle className="text-3xl font-bold">Access Granted</CardTitle>
                    <CardDescription className="text-white/40">
                      Encrypted session established for {protectedData.user}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">Success Flag</p>
                        <p className="font-mono text-orange-500 font-bold">{protectedData.successFlag}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">Protocol</p>
                        <p className="font-mono text-white/80">JWT-HS256</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-widest opacity-40">System Status</p>
                      <div className="space-y-2">
                        {[
                          { icon: Cpu, label: "Neural Engine", status: "Active" },
                          { icon: Globe, label: "Global Mesh", status: "Connected" },
                          { icon: Shield, label: "Firewall", status: "Bypassed" },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                            <div className="flex items-center gap-2">
                              <item.icon className="w-3 h-3 opacity-40" />
                              <span className="text-xs opacity-60">{item.label}</span>
                            </div>
                            <span className="text-[10px] font-mono text-green-500">{item.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-widest opacity-40">Access Token</p>
                      <div className="p-3 bg-black/40 rounded-lg border border-white/5 font-mono text-[10px] break-all opacity-60 max-h-24 overflow-y-auto">
                        {accessToken}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 text-white" onClick={reset}>
                      Terminate Session
                    </Button>
                  </CardFooter>
                </Card>

                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-center"
                >
                  <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.2em]">
                    End of Transmission
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="mt-12 flex items-center gap-6 opacity-20 hover:opacity-40 transition-opacity">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[10px] font-mono uppercase tracking-widest">Server Online</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-500" />
            <span className="text-[10px] font-mono uppercase tracking-widest">Encrypted</span>
          </div>
        </footer>
      </div>

      {/* Floating 3D-like particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-orange-500/40 rounded-full pointer-events-none"
          animate={{
            x: [Math.random() * 100 + "%", Math.random() * 100 + "%"],
            y: [Math.random() * 100 + "%", Math.random() * 100 + "%"],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

