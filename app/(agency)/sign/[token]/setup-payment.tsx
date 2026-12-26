"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { loadStripe } from "@stripe/stripe-js/pure";
import type { Stripe, StripeElements, StripePaymentElement } from "@stripe/stripe-js";

export function SetupPayment({ token, amount, refresh, children }: {
  token: string;
  amount: string;
  refresh: () => Promise<void>;
  children: ReactNode;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const payment = useRef<{ stripe: Stripe; elements: StripeElements } | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("payment_intent_client_secret")) {
      for (const key of ["payment_intent_client_secret", "payment_intent", "redirect_status"]) url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
    }
    let cancelled = false;
    const controller = new AbortController();
    let element: StripePaymentElement | undefined;
    async function initialize() {
      try {
        const response = await fetch("/api/sign/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
          signal: controller.signal,
        });
        const result = await response.json();
        if (cancelled) return;
        if (!response.ok) throw new Error(result.error || "Couldn’t load payment.");
        if (result.confirmed) { await refresh(); return; }
        if (result.pending) { setPending(true); return; }
        const stripe = await loadStripe(result.publishableKey);
        if (cancelled || !mount.current) return;
        if (!stripe) throw new Error("Stripe didn’t load. Refresh to try again.");
        const elements = stripe.elements({ clientSecret: result.clientSecret });
        element = elements.create("payment");
        element.on("ready", () => setReady(true));
        element.on("loaderror", () => setError("Stripe couldn’t load the card form. Refresh to try again."));
        element.mount(mount.current);
        payment.current = { stripe, elements };
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Couldn’t load payment.");
      }
    }
    void initialize();
    return () => {
      cancelled = true;
      controller.abort();
      element?.destroy();
      payment.current = null;
    };
  }, [token, refresh]);

  useEffect(() => {
    if (!pending) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      void refresh();
      if (++attempts === 30) window.clearInterval(timer);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [pending, refresh]);

  async function pay() {
    if (!payment.current || busy || pending) return;
    setBusy(true);
    setError("");
    try {
      const { stripe, elements } = payment.current;
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: new URL(window.location.pathname + "#payment", window.location.origin).href },
        redirect: "if_required",
      });
      if (error) throw new Error(error.message || "Payment couldn’t be completed.");
      setPending(true);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment couldn’t be completed.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div ref={mount} style={{ width: "100%", minWidth: 0 }} />
    <button type="button" className="sg-btn sg-btn-pri sg-btn-lg"
      disabled={!ready || busy || pending} onClick={() => void pay()}>
      {pending ? "Confirming payment…" : busy ? "Processing…" : `Pay ${amount}`}{children}
    </button>
    {pending && <small role="status">Waiting for Stripe confirmation. You can reload this page to check.</small>}
    {error && <small role="alert">{error}</small>}
  </>;
}
