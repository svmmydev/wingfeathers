import Link from "next/link";

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl px-8 py-16">
      <h1 className="mb-10 text-4xl font-semibold tracking-tight text-(--color-text)">
        Política de privacidad
      </h1>

      <div className="space-y-8 leading-7 text-(--color-text-muted)">
        <article>
          <h2 className="mb-3 text-xl font-semibold text-(--color-text)">
            Datos personales y finalidad
          </h2>

          <p>
            Los datos facilitados mediante el formulario de contacto, incluyendo
            nombre, correo electrónico, asunto y mensaje, se utilizan
            exclusivamente para atender consultas y solicitudes relacionadas con
            la galería y sus fotografías.
          </p>

          <p className="mt-3">
            Estos datos no se utilizan para enviar publicidad, realizar campañas
            comerciales ni elaborar perfiles comerciales.
          </p>
        </article>

        <article>
          <h2 className="mb-3 text-xl font-semibold text-(--color-text)">
            Base jurídica
          </h2>

          <p>
            El tratamiento se basa en el interés legítimo de atender las
            consultas remitidas voluntariamente por los visitantes y garantizar
            la seguridad del sitio web.
          </p>

          <p className="mt-3">
            Los datos solicitados en el formulario son necesarios para gestionar
            y responder adecuadamente a las consultas.
          </p>
        </article>

        <article>
          <h2 className="mb-3 text-xl font-semibold text-(--color-text)">
            Conservación de los datos
          </h2>

          <p>
            Los datos se conservarán durante el tiempo necesario para gestionar
            las consultas, acreditar las autorizaciones de uso de fotografías y
            atender posibles obligaciones legales.
          </p>
        </article>

        <article>
          <h2 className="mb-3 text-xl font-semibold text-(--color-text)">
            Servicios de terceros
          </h2>

          <p>
            WingFeathers utiliza servicios tecnológicos externos para garantizar
            su funcionamiento, seguridad y comunicación:
          </p>

          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Vercel: alojamiento de la aplicación web.</li>
            <li>Supabase: base de datos y autenticación administrativa.</li>
            <li>Cloudflare: almacenamiento de imágenes y seguridad.</li>
            <li>Resend: envío de mensajes del formulario de contacto.</li>
            <li>Google Gmail: recepción y gestión de consultas.</li>
          </ul>

          <p className="mt-3">
            Algunos de estos servicios pueden tratar datos fuera del Espacio
            Económico Europeo, incluidos Estados Unidos. Los proveedores
            disponen de mecanismos de transferencia internacional, como
            decisiones de adecuación y cláusulas contractuales tipo, cuando
            resultan aplicables.
          </p>

          <p className="mt-3">
            Puede solicitar información adicional sobre estas garantías mediante
            el formulario de contacto.
          </p>
        </article>

        <article>
          <h2 className="mb-3 text-xl font-semibold text-(--color-text)">
            Derechos de los usuarios
          </h2>

          <p>
            Los interesados pueden solicitar el acceso, rectificación,
            supresión, limitación del tratamiento, oposición y portabilidad de
            sus datos, cuando corresponda, mediante el{" "}
            <Link href="/contact" className="text-(--color-accent) underline">
              formulario de contacto
            </Link>
            .
          </p>

          <p className="mt-3">
            También pueden presentar una reclamación ante la Agencia Española de
            Protección de Datos (www.aepd.es).
          </p>
        </article>
      </div>
    </section>
  );
}
