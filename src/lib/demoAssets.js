// demoAssets.js
// -----------------------------------------------------------------------
// Loads real demo photos from the shared image library (see
// data/imageLibrary.js) as File objects, so the "generate a demo" buttons
// and the upload pipeline both work on genuine pictures instead of
// canvas-drawn placeholders.
// -----------------------------------------------------------------------

export async function loadImageAsFile(url, name) {
  const res = await fetch(url);
  const blob = await res.blob();
  const ext = (blob.type && blob.type.split("/")[1]) || "jpg";
  return new File([blob], `${name.replace(/\s+/g, "-").toLowerCase()}.${ext}`, {
    type: blob.type || "image/jpeg"
  });
}
