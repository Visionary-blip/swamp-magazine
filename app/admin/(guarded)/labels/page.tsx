import { AdminLabelsScreen } from "@/features/admin";

// Typed inline rather than through PageProps<...>, for the same reason the
// layout above does it.
type AdminLabelsPageProps = {
  searchParams: Promise<{ order?: string | string[] }>;
};

export default async function AdminLabelsPage({
  searchParams,
}: AdminLabelsPageProps) {
  const { order } = await searchParams;

  return (
    <AdminLabelsScreen
      orderId={typeof order === "string" ? order : undefined}
    />
  );
}
