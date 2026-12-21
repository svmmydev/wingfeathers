"use client";

import Script from "next/script";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendContactMessage } from "./actions";
import Link from "next/link";

type TurnstileOptions = {
  sitekey: string;
  theme: "dark";
  size: "flexible" | "compact";
  action: string;
  "response-field": boolean;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: TurnstileOptions,
      ) => string | undefined;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const inputClassName =
  "mt-2 w-full rounded-xl border border-(--color-border) bg-(--color-background-body) px-4 py-3 text-sm text-(--color-text) outline-none transition focus:border-(--color-border-accent)";

export function ContactForm() {
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const [scriptReady, setScriptReady] = useState(false);
  const [token, setToken] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [securityError, setSecurityError] = useState("");

  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    const turnstile = window.turnstile;
    const container = turnstileContainer.current;

    if (!scriptReady || !siteKey || !turnstile || !container) {
      return;
    }

    widgetId.current =
      turnstile.render(container, {
        sitekey: siteKey,
        theme: "dark",
        size: container.clientWidth < 300 ? "compact" : "flexible",
        action: "contact",
        "response-field": false,

        callback: (token) => {
          setToken(token);
          setSecurityError("");
        },

        "expired-callback": () => {
          setToken("");
        },

        "error-callback": () => {
          setToken("");
          setSecurityError(
            "No se ha podido completar la verificación de seguridad.",
          );
        },
      }) ?? null;

    return () => {
      if (widgetId.current !== null) {
        turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [scriptReady, siteKey]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSending || !token) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    formData.set("cf-turnstile-response", token);

    setIsSending(true);
    setResult(null);

    try {
      const response = await sendContactMessage(formData);

      setResult(response);

      if (response.success) {
        form.reset();
      }
    } catch {
      setResult({
        success: false,
        message: "No se ha podido enviar el mensaje. Inténtalo de nuevo.",
      });
    } finally {
      setIsSending(false);
      setToken("");

      if (widgetId.current !== null) {
        window.turnstile?.reset(widgetId.current);
      }
    }
  }

  return (
    <article className="min-w-0 rounded-2xl border border-(--color-border) bg-(--color-surface) p-6 shadow-lg shadow-black/25">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() =>
          setSecurityError(
            "No se ha podido cargar la verificación de seguridad.",
          )
        }
      />

      <h2 className="mb-6 text-xl font-semibold text-(--color-text)">
        Enviar una consulta
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset disabled={isSending} className="space-y-5">
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Nombre
            </label>

            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              required
              className={inputClassName}
            />
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <label htmlFor="email" className="text-sm font-medium">
              Correo electrónico
            </label>

            <span
              id="email-hint"
              className="text-xs italic text-(--color-text-muted)"
            >
              Indica un correo electrónico válido
            </span>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              className={inputClassName}
              aria-describedby="email-hint"
            />
          </div>

          <div>
            <label htmlFor="subject" className="text-sm font-medium">
              Asunto
            </label>

            <input
              id="subject"
              name="subject"
              type="text"
              maxLength={100}
              required
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="message" className="text-sm font-medium">
              Mensaje
            </label>

            <textarea
              id="message"
              name="message"
              rows={6}
              maxLength={3000}
              required
              className={`${inputClassName} resize-y`}
            />
          </div>
        </fieldset>

        <p className="text-xs leading-5 text-(--color-text-muted)">
          Se tratarán tus datos exclusivamente para atender tu consulta, sobre
          la base de su interés legítimo. Se utilizan proveedores tecnológicos
          que pueden tratar datos fuera del Espacio Económico Europeo. Puedes
          consultar tus derechos y más información en nuestra{" "}
          <Link
            href="/privacy"
            className="underline transition hover:text-(--color-accent)"
          >
            política de privacidad
          </Link>
          .
        </p>

        <div ref={turnstileContainer} className="overflow-x-auto" />

        {securityError && (
          <p role="alert" className="text-sm text-red-400">
            {securityError}
          </p>
        )}

        {result && (
          <p
            role={result.success ? "status" : "alert"}
            className={`rounded-xl border px-4 py-3 text-sm ${
              result.success
                ? "border-green-800 bg-green-950/40 text-green-200"
                : "border-red-900 bg-red-950/40 text-red-200"
            }`}
          >
            {result.message}
          </p>
        )}

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={isSending || !token}
            className="cursor-pointer rounded-xl border border-(--color-border) bg-(--color-button-background) px-5 py-3 mt-2 text-sm font-medium text-white transition hover:border-(--color-border-accent) hover:text-(--color-accent) disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSending ? "Enviando..." : "Enviar mensaje"}
          </button>
        </div>
      </form>
    </article>
  );
}
