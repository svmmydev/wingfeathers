"use server";

type ContactResult = {
  success: boolean;
  message: string;
};

function getFormValue(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

export async function sendContactMessage(
  formData: FormData,
): Promise<ContactResult> {
  const name = getFormValue(formData, "name");
  const email = getFormValue(formData, "email");
  const subject = getFormValue(formData, "subject");
  const message = getFormValue(formData, "message");
  const token = getFormValue(formData, "cf-turnstile-response");

  if (!name || !email || !subject || !message) {
    return {
      success: false,
      message: "Debes completar todos los campos.",
    };
  }

  if (
    name.length > 100 ||
    email.length > 254 ||
    subject.length > 100 ||
    message.length > 3000
  ) {
    return {
      success: false,
      message: "Alguno de los campos supera la longitud permitida.",
    };
  }

  const emailPattern = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

  if (!emailPattern.test(email)) {
    return {
      success: false,
      message: "Introduce una dirección de correo válida.",
    };
  }

  if (/[\r\n]/.test(subject)) {
    return {
      success: false,
      message: "El asunto no es válido.",
    };
  }

  if (!token || token.length > 2048) {
    return {
      success: false,
      message: "Completa la verificación de seguridad.",
    };
  }

  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  const contactEmailFrom = process.env.CONTACT_EMAIL_FROM;
  const contactEmailTo = process.env.CONTACT_EMAIL_TO;

  if (
    !turnstileSecret ||
    !resendApiKey ||
    !contactEmailFrom ||
    !contactEmailTo
  ) {
    console.error("Faltan variables de entorno del formulario de contacto.");

    return {
      success: false,
      message: "El servicio de contacto no está disponible.",
    };
  }

  try {
    const verificationResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          secret: turnstileSecret,
          response: token,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );

    const verification = await verificationResponse.json();

    if (!verificationResponse.ok || verification.success !== true) {
      return {
        success: false,
        message: "No se ha podido verificar la seguridad del formulario.",
      };
    }

    const allowedHostnames = [
      "wingfeathers.eu",
      "www.wingfeathers.eu",
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
    ];

    if (
      process.env.NODE_ENV === "production" &&
      (verification.action !== "contact" ||
        typeof verification.hostname !== "string" ||
        !allowedHostnames.includes(verification.hostname))
    ) {
      return {
        success: false,
        message: "La verificación de seguridad no es válida.",
      };
    }

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: contactEmailFrom,
        to: [contactEmailTo],
        reply_to: email,
        subject: `WingFeathers - ${subject}`,
        text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!resendResponse.ok) {
      console.error("Error de Resend:", resendResponse.status);

      return {
        success: false,
        message: "No se ha podido enviar el mensaje. Inténtalo de nuevo.",
      };
    }

    return {
      success: true,
      message: "Tu mensaje se ha enviado correctamente.",
    };
  } catch {
    console.error("Error al procesar el formulario de contacto.");

    return {
      success: false,
      message: "Ha ocurrido un error. Inténtalo de nuevo más tarde.",
    };
  }
}
