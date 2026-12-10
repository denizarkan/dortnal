import Image from "next/image";
import { siteContact } from "@/lib/site-contact";
import styles from "./contact-icons.module.css";

export function ContactIcons({ className, whatsappLabel }: { className: string; whatsappLabel: string }) {
  return (
    <div className={`${styles.icons} ${className}`}>
      <a href={siteContact.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram · ${siteContact.instagramHandle}`}>
        <Image src="/assets/logos/footer-instagram.svg" width={32} height={32} alt="" unoptimized />
      </a>
      <a href={siteContact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={whatsappLabel}>
        <Image src="/assets/logos/footer-whatsapp.svg" width={32} height={32} alt="" unoptimized />
      </a>
      <a href={`mailto:${siteContact.email}`} aria-label={siteContact.email}>
        <Image src="/assets/logos/footer-email.svg" width={40} height={32} alt="" unoptimized />
      </a>
    </div>
  );
}
