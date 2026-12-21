import { ContactForm } from "./ContactForm";

export default function ContactPage() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-8 px-8 py-16">
      <div className="max-w-3xl">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.25em] text-(--color-accent)">
          Contacto
        </p>

        <h1 className="text-4xl font-semibold tracking-tight text-(--color-text)">
          Contacto y uso de fotografías
        </h1>

        <p className="mt-4 text-lg leading-8 text-(--color-text-muted)">
          Para consultas relacionadas con las fotografías, especies publicadas o
          solicitudes de uso del material visual, puedes contactarme mediante el
          siguiente formulario.
        </p>

        <p className="mt-4 text-lg leading-8 text-(--color-text-muted)">
          Las fotografías publicadas en WingFeathers pertenecen a Rafael Mateos.
          Cualquier uso, reproducción, distribución o publicación del material
          requiere consentimiento expreso previo.
        </p>
      </div>

      <div className="grid item-start gap-5 md:grid-cols-2 mt-8">
        <ContactForm />
      </div>
    </section>
  );
}
