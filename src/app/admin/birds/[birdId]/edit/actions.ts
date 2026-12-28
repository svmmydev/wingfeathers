"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createSlug } from "@/lib/slug";
import { deleteBirdPhotos } from "@/app/admin/birds/[birdId]/photos/actions";
import { normalizeText, normalizeDescription } from "@/lib/normalize-text";

function getFormValue(formData: FormData, fieldName: string): string {
  return String(formData.get(fieldName) ?? "").trim();
}

function redirectToEditWithError(birdId: string, message: string): never {
  const encodedBirdId = encodeURIComponent(birdId);
  const encodedMessage = encodeURIComponent(message);

  redirect(`/admin/birds/${encodedBirdId}/edit?error=${encodedMessage}`);
}

export async function updateBird(formData: FormData): Promise<void> {
  const birdId = getFormValue(formData, "birdId");
  const originalSlug = getFormValue(formData, "originalSlug");

  if (!birdId) {
    redirect("/birds");
  }

  const commonName = normalizeText(getFormValue(formData, "commonName"));
  const slug = createSlug(commonName);
  const scientificName = normalizeText(
    getFormValue(formData, "scientificName"),
  );
  const family = normalizeText(getFormValue(formData, "family"));
  const geography = normalizeText(getFormValue(formData, "geography"));
  const description = normalizeDescription(
    getFormValue(formData, "description"),
  );
  const habitat = normalizeText(getFormValue(formData, "habitat"));
  const feeding = normalizeText(getFormValue(formData, "feeding"));
  const breeding = normalizeText(getFormValue(formData, "breeding"));
  const size = normalizeText(getFormValue(formData, "size"));
  const isNative = formData.get("isNative") === "on";

  if (!commonName || !scientificName || !family) {
    redirectToEditWithError(
      birdId,
      "El slug, el nombre común, el nombre científico y la familia son obligatorios.",
    );
  }

  if (!slug) {
    redirectToEditWithError(
      birdId,
      "El nombre común debe contener al menos una letra o un número.",
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("birds")
    .update({
      slug,
      common_name: commonName,
      scientific_name: scientificName,
      family,
      is_native: isNative,
      geography,
      description,
      habitat,
      feeding,
      breeding,
      size,
    })
    .eq("id", birdId)
    .select("slug")
    .maybeSingle();

  if (error) {
    console.error("Error updating bird:", error);

    const message =
      error.code === "23505"
        ? "Ya existe otra ave con ese nombre común."
        : "No se ha podido guardar el ave.";

    redirectToEditWithError(birdId, message);
  }

  if (!data) {
    redirectToEditWithError(birdId, "No se ha encontrado el ave.");
  }

  revalidatePath("/");
  revalidatePath("/birds");
  revalidatePath(`/birds/${originalSlug}`);
  revalidatePath(`/birds/${data.slug}`);

  redirect(`/birds/${data.slug}`);
}

export async function deleteBird(formData: FormData): Promise<void> {
  const birdId = getFormValue(formData, "birdId");
  const birdSlug = getFormValue(formData, "birdSlug");

  if (!birdId) {
    redirect("/birds");
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Obtener las fotografías asociadas al ave.
  const { data: photos, error: photosError } = await supabase
    .from("photos")
    .select("id")
    .eq("bird_id", birdId);

  if (photosError) {
    console.error("Error fetching bird photos:", photosError);
    redirectToEditWithError(
      birdId,
      "No se han podido consultar las fotografías del ave.",
    );
  }

  if (photos && photos.length > 0) {
    let failedCount = 0;

    try {
      const result = await deleteBirdPhotos(
        birdId,
        photos.map((photo) => photo.id),
      );

      failedCount = result.failedIds.length;
    } catch (error) {
      console.error("Error deleting bird photos:", error);
      redirectToEditWithError(
        birdId,
        "No se han podido eliminar las fotografías del ave.",
      );
    }

    if (failedCount > 0) {
      redirectToEditWithError(
        birdId,
        "Algunas fotografías no se han podido eliminar. La ficha se conserva para poder reintentarlo.",
      );
    }
  }

  const { data, error } = await supabase
    .from("birds")
    .delete()
    .eq("id", birdId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Error deleting bird:", error);

    redirectToEditWithError(birdId, "No se ha podido eliminar la ficha.");
  }

  if (!data) {
    redirectToEditWithError(
      birdId,
      "No se ha encontrado la ficha que intentabas eliminar.",
    );
  }

  revalidatePath("/");
  revalidatePath("/birds");

  if (birdSlug) {
    revalidatePath(`/birds/${birdSlug}`);
  }

  redirect("/birds");
}
