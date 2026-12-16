import { redirect } from "next/navigation";
import { pageMetadata } from "@/config/metadata";

export const metadata = pageMetadata("/cgpa-calculator");

export default function LegacyCGPARoute() {
  redirect("/cgpa-calculator");
}
