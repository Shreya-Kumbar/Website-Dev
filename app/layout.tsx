import {Live} from "./live";import Shell from "./Shell";
import "./style.css";
import { shop, base, maps } from "./data";
import { Header } from "./ui";
import { MapPin, Phone, Clock3, Mail } from "lucide-react";
export const revalidate = 60;
export const metadata = {
  metadataBase: new URL(base),
  title: "Dev Computer – Laptop Shop in Sitamarhi, Bihar",
  description:
    "Explore laptops, desktops and accessories at Dev Computer, Mahanth Sah Chowk, Sitamarhi. Ask about prices, EMI and local support.",
};
export default function Layout({children}:any){
 return <html lang="en-IN"><body><Live><Shell>{children}</Shell></Live></body></html>
}