import { Suspense } from "react";
import VendasClient from "./vendas-client";

export default function VendasPage() {
  return (
    <Suspense fallback={null}>
      <VendasClient />
    </Suspense>
  );
}