import { notFound } from "next/navigation";
import { getProductById } from "@/lib/products";
import { ProductEditor } from "@/components/admin/ProductEditor";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "new") return <ProductEditor />;
  const p = await getProductById(Number(id));
  if (!p) notFound();
  return <ProductEditor product={p} />;
}
