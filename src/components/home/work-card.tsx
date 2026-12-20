"use client"

import { useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Check } from "lucide-react"

import { ProgressiveBlur } from "./ui/progressive-blur"

export type WorkStatus = "for_sale" | "sold" | "pending_sale" | "not_for_sale"

interface WorkCardProps {
  src: string
  alt: string
  title?: string
  subtitle?: string
  price?: string | number
  status?: WorkStatus | string
  isSelected?: boolean
  onToggleSelect?: () => void
  onClick?: () => void
}

const DEFAULT_PRICE = "$50"

function normalizeStatus(status?: string): WorkStatus {
  const cleaned = status
    ?.toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_")

  if (cleaned === "sold") return "sold"
  if (cleaned === "pending_sale" || cleaned === "pending") return "pending_sale"
  if (cleaned === "not_for_sale" || cleaned === "nfs") return "not_for_sale"
  return "for_sale"
}

const STATUS_BADGE_STYLES: Record<
  Exclude<WorkStatus, "for_sale">,
  { label: string; className: string }
> = {
  sold: {
    label: "Sold",
    className: "bg-red-600/85 text-white",
  },
  pending_sale: {
    label: "Pending Sale",
    className: "bg-amber-500/90 text-zinc-950",
  },
  not_for_sale: {
    label: "Not for Sale",
    className: "bg-zinc-900/75 text-zinc-200",
  },
}

export function WorkCard({
  src,
  alt,
  title,
  subtitle,
  price,
  status,
  isSelected = false,
  onToggleSelect,
  onClick,
}: WorkCardProps) {
  const [isHover, setIsHover] = useState(false)

  const normalizedStatus = normalizeStatus(status)
  const isForSale = normalizedStatus === "for_sale"

  const displayPrice =
    price !== undefined && price !== null && price !== ""
      ? typeof price === "number"
        ? `$${price}`
        : String(price).startsWith("$")
          ? String(price)
          : `$${price}`
      : DEFAULT_PRICE

  const itemTitle = title || alt

  const handleSelectClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isForSale || !onToggleSelect) return
    onToggleSelect()
  }

  const badge = isForSale
    ? { label: displayPrice, className: "bg-black/50 text-white" }
    : STATUS_BADGE_STYLES[normalizedStatus]

  return (
    <div
      className={`relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl transition-all sm:rounded-2xl ${
        isSelected ? "ring-4 ring-zinc-900 ring-offset-2" : ""
      }`}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
      onClick={onClick}
    >
      <Image
        src={src}
        alt={alt}
        fill
        className="absolute inset-0 h-full w-full object-cover"
        sizes="(max-width: 640px) 50vw, 33vw"
      />

      {/* Top-right badge: ONLY price if for_sale, otherwise status */}
      <div
        className={`pointer-events-none absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md ${badge.className}`}
      >
        {badge.label}
      </div>

      {/* Top-left selection indicator for for_sale items */}
      {isForSale && (
        <button
          type="button"
          onClick={handleSelectClick}
          aria-label={
            isSelected ? `Remove ${itemTitle} from cart` : `Select ${itemTitle}`
          }
          className={`absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border transition-all backdrop-blur-md ${
            isSelected
              ? "border-zinc-900 bg-zinc-900 text-white"
              : "border-white/70 bg-black/35 text-white hover:bg-black/60"
          }`}
        >
          {isSelected && <Check className="h-4 w-4" />}
        </button>
      )}

      <ProgressiveBlur
        className="pointer-events-none absolute bottom-0 left-0 h-[45%] w-full"
        blurIntensity={0.5}
        animate={isHover || isSelected ? "visible" : "hidden"}
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      />

      <motion.div
        className="absolute bottom-0 left-0 right-0"
        animate={isHover || isSelected ? "visible" : "hidden"}
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <div className="flex items-end justify-between gap-3 px-5 py-4">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left">
            <p className="w-full break-words text-base font-medium leading-tight text-white">
              {itemTitle}
            </p>
            {subtitle && (
              <span className="w-full break-words text-sm leading-tight text-white">
                {subtitle}
              </span>
            )}
          </div>

          {isForSale && (
            <button
              type="button"
              onClick={handleSelectClick}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-transform hover:scale-105 active:scale-95 ${
                isSelected ? "bg-zinc-900 text-white" : "bg-white text-zinc-900"
              }`}
            >
              {isSelected ? "Added ✓" : `Select · ${displayPrice}`}
            </button>
          )}
        </div>
      </motion.div>

      {/* <motion.div
        className="absolute bottom-0 left-0 right-0"
        animate={isHover || isSelected ? 'visible' : 'hidden'}
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
        }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <div className="flex items-end justify-between gap-2 px-5 py-4">
          <div className="flex flex-col items-start gap-0">
            <p className="text-base font-medium text-white">{itemTitle}</p>
            {subtitle && (
              <span className="text-sm text-white">{subtitle}</span>
            )}
          </div>

          {isForSale && (
            <button
              type="button"
              onClick={handleSelectClick}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-transform hover:scale-105 active:scale-95 ${
                isSelected
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white text-zinc-900'
              }`}
            >
              {isSelected ? 'Added ✓' : `Select · ${displayPrice}`}
            </button>
          )}
        </div>
      </motion.div> */}
    </div>
  )
}

// 'use client';

// import { useState } from 'react';
// import { ProgressiveBlur } from './ui/progressive-blur';
// import { motion } from 'framer-motion';
// import Image from 'next/image';
// import { VenmoPaymentModal } from './venmo-payment-modal';

// export type WorkStatus =
//   | 'for_sale'
//   | 'sold'
//   | 'pending_sale'
//   | 'not_for_sale';

// interface WorkCardProps {
//   src: string;
//   alt: string;
//   title?: string;
//   subtitle?: string;
//   price?: string | number;
//   status?: WorkStatus | string;
//   venmoUsername?: string;
//   venmoLink?: string;
//   qrCodeUrl?: string;
//   onClick?: () => void;
// }

// const DEFAULT_PRICE = '$50';

// // Normalize flexible status strings from a database/CMS (e.g. "Sold", "pending sale", "for_sale")
// function normalizeStatus(status?: string): WorkStatus {
//   const cleaned = status?.toLowerCase().trim().replace(/[\s-]+/g, '_');

//   if (cleaned === 'sold') return 'sold';
//   if (cleaned === 'pending_sale' || cleaned === 'pending') return 'pending_sale';
//   if (cleaned === 'not_for_sale' || cleaned === 'nfs') return 'not_for_sale';
//   return 'for_sale';
// }

// const STATUS_BADGE_STYLES: Record<
//   Exclude<WorkStatus, 'for_sale'>,
//   { label: string; className: string }
// > = {
//   sold: {
//     label: 'Sold',
//     className: 'bg-red-600/85 text-white',
//   },
//   pending_sale: {
//     label: 'Pending Sale',
//     className: 'bg-amber-500/90 text-zinc-950',
//   },
//   not_for_sale: {
//     label: 'Not for Sale',
//     className: 'bg-zinc-900/75 text-zinc-200',
//   },
// };

// export function WorkCard({
//   src,
//   alt,
//   title,
//   subtitle,
//   price,
//   status,
//   venmoUsername = 'elite-swim-academy',
//   venmoLink,
//   qrCodeUrl = '/placeholder.svg?height=128&width=128&text=Venmo+QR+Code',
//   onClick,
// }: WorkCardProps) {
//   const [isHover, setIsHover] = useState(false);
//   const [isPaymentOpen, setIsPaymentOpen] = useState(false);

//   const normalizedStatus = normalizeStatus(status);
//   console.log(normalizedStatus)
//   const isForSale = normalizedStatus === 'for_sale';

//   // Format numeric prices or fall back to DEFAULT_PRICE
//   const displayPrice =
//     price !== undefined && price !== null && price !== ''
//       ? typeof price === 'number'
//         ? `$${price}`
//         : String(price).startsWith('$')
//           ? String(price)
//           : `$${price}`
//       : DEFAULT_PRICE;

//   const itemTitle = title || alt;

//   const handleBuyClick = (e: React.MouseEvent) => {
//     e.stopPropagation(); // Prevents opening the ImageModal
//     if (!isForSale) return;
//     setIsPaymentOpen(true);
//   };

//   const badge = isForSale
//     ? { label: displayPrice, className: 'bg-black/50 text-white' }
//     : STATUS_BADGE_STYLES[normalizedStatus];

//   return (
//     <>
//       <div
//         className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl sm:rounded-2xl"
//         onMouseEnter={() => setIsHover(true)}
//         onMouseLeave={() => setIsHover(false)}
//         onClick={onClick}
//       >
//         <Image
//           src={src}
//           alt={alt}
//           fill
//           className="absolute inset-0 h-full w-full object-cover"
//           sizes="(max-width: 640px) 50vw, 33vw"
//         />

//         {/* Top-right badge: shows ONLY price if for_sale, otherwise status */}
//         <div
//           className={`pointer-events-none absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md ${badge.className}`}
//         >
//           {badge.label}
//         </div>

//         <ProgressiveBlur
//           className="pointer-events-none absolute bottom-0 left-0 h-[75%] w-full"
//           blurIntensity={0.5}
//           animate={isHover ? 'visible' : 'hidden'}
//           variants={{
//             hidden: { opacity: 0 },
//             visible: { opacity: 1 },
//           }}
//           transition={{ duration: 0.2, ease: 'easeOut' }}
//         />

//         <motion.div
//           className="absolute bottom-0 left-0 right-0"
//           animate={isHover ? 'visible' : 'hidden'}
//           variants={{
//             hidden: { opacity: 0 },
//             visible: { opacity: 1 },
//           }}
//           transition={{ duration: 0.2, ease: 'easeOut' }}
//         >
//           <div className="flex items-end justify-between gap-2 px-5 py-4">
//             <div className="flex flex-col items-start gap-0">
//               <p className="text-base font-medium text-white">{itemTitle}</p>
//               {subtitle && (
//                 <span className="text-sm text-zinc-300">{subtitle}</span>
//               )}
//             </div>

//             {isForSale && (
//               <button
//                 type="button"
//                 onClick={handleBuyClick}
//                 className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-900 transition-transform hover:scale-105 active:scale-95"
//               >
//                 Buy · {displayPrice}
//               </button>
//             )}
//           </div>
//         </motion.div>
//       </div>

//       {/* Venmo Payment Modal only renders when for sale */}
//       {isForSale && (
//         <VenmoPaymentModal
//           isOpen={isPaymentOpen}
//           onClose={() => setIsPaymentOpen(false)}
//           amount={displayPrice}
//           programTitle={itemTitle}
//           venmoUsername={venmoUsername}
//           venmoLink={venmoLink}
//           qrCodeUrl={qrCodeUrl}
//         />
//       )}
//     </>
//   );
// }

// // 'use client';

// // import { useState } from 'react';
// // import { ProgressiveBlur } from './ui/progressive-blur';
// // import { motion } from 'framer-motion';
// // import Image from "next/image"
// // interface WorkCardProps {
// //   src: string;
// //   alt: string;
// //   title?: string;
// //   subtitle?: string;
// // }

// // export function WorkCard({ src, alt, title, subtitle, onClick }: any) {
// //   const [isHover, setIsHover] = useState(false);

// //   return (

// //       <div
// //         className='relative aspect-square w-full overflow-hidden rounded-xl sm:rounded-2xl'
// //         onMouseEnter={() => setIsHover(true)}
// //         onMouseLeave={() => setIsHover(false)}
// //         onClick={onClick}   // ← ADD THIS
// //       >

// //         <Image
// //           src={src}
// //           alt={alt}
// //           fill
// //           className="absolute inset-0 h-full w-full object-cover"
// //           sizes="100vw"
// //         />

// //         <ProgressiveBlur
// //           className='pointer-events-none absolute bottom-0 left-0 h-[75%] w-full'
// //           blurIntensity={0.5}
// //           animate={isHover ? 'visible' : 'hidden'}
// //           variants={{
// //             hidden: { opacity: 0 },
// //             visible: { opacity: 1 },
// //           }}
// //           transition={{ duration: 0.2, ease: 'easeOut' }}
// //         />
// //         <motion.div
// //           className='absolute bottom-0 left-0'
// //           animate={isHover ? 'visible' : 'hidden'}
// //           variants={{
// //             hidden: { opacity: 0 },
// //             visible: { opacity: 1 },
// //           }}
// //           transition={{ duration: 0.2, ease: 'easeOut' }}
// //         >
// //           <div className='flex flex-col items-start gap-0 px-5 py-4'>
// //             <p className='text-base font-medium text-white'>{title || alt}</p>
// //             {subtitle && <span className='text-base text-zinc-300'>{subtitle}</span>}
// //           </div>
// //         </motion.div>
// //       </div>

// //   );
// // }
