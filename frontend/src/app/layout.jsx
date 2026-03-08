import { Inter } from "next/font/google";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "MediCare HMS - Hospital Management System",
  description:
    "Complete Hospital Management System with Patient, Doctor, Appointment, Billing, Pharmacy, Lab, and Staff management.",
  keywords: "hospital management, patient care, healthcare, HMS",
};

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
