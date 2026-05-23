import { ImageEditorPage } from "../../../../../../components/ImageEditorPage";

export default async function Page({ params }: { params: Promise<{ id: string; imageId: string }> }) {
  const { id, imageId } = await params;
  return <ImageEditorPage projectId={id} imageId={imageId} />;
}
