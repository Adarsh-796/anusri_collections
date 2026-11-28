// International number with country code, in WhatsApp's digits-only format.
const boutiqueWhatsAppNumber = "916309762468";
// const boutiqueWhatsAppNumber = "919121969139";

export function whatsAppDraftUrl(message: string) {
  return `https://wa.me/${boutiqueWhatsAppNumber}?text=${encodeURIComponent(message)}`;
}
