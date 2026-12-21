"use client"

import { useEffect, useState } from "react"
import { Ingrid_Darling } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ShoppingBag, X } from "lucide-react"

import { CartWorkItem, Checkout } from "./checkout-block"
import { FlipReveal, FlipRevealItem } from "./ui/flip-reveal"
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group"
import { WorkCard } from "./work-card"

const ingridDarling = Ingrid_Darling({
  subsets: ["latin"],
  weight: "400",
})

const DEFAULT_PRICE = 50

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] },
  },
}

function parsePrice(price: any): number {
  if (typeof price === "number" && !Number.isNaN(price)) return price
  if (typeof price === "string") {
    const cleaned = Number(price.replace(/[^0-9.]/g, ""))
    if (!Number.isNaN(cleaned) && cleaned > 0) return cleaned
  }
  return DEFAULT_PRICE
}

const ImageModal = ({ item, onClose }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-4 dark:bg-black/95"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 16 }}
        className="relative h-[80vh] w-full max-w-4xl sm:h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={item.url}
          alt={item.name || item.title}
          fill
          unoptimized
          className="rounded-lg object-contain"
          sizes="100vw"
        />
      </motion.div>

      <button
        onClick={onClose}
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white transition-colors hover:bg-black/90"
        aria-label="Close image view"
      >
        <X size={22} />
      </button>
    </motion.div>
  )
}

export function WorksContent({ works, payment }: any) {
  const [key, setKey] = useState("all")
  const [images, setImages] = useState(works)
  const [selectedImage, setSelectedImage] = useState<any>(null)

  // Multi-select cart state
  const [cart, setCart] = useState<CartWorkItem[]>([])
  const [isCheckout, setIsCheckout] = useState(false)

  useEffect(() => {
    if (key === "all") {
      setImages(works)
    } else {
      setImages(works.filter((img: any) => img.category === key))
    }
  }, [key, works])

  const toggleCartItem = (work: any) => {
    const id = String(work.id ?? work.url)
    setCart((prev) => {
      const exists = prev.some((item) => item.id === id)
      if (exists) {
        return prev.filter((item) => item.id !== id)
      }
      return [
        ...prev,
        {
          id,
          name: work.name,
          url: work.url,
          category: work.category,
          price: parsePrice(work.price),
        },
      ]
    })
  }

  const removeCartItem = (id: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== id)
      if (updated.length === 0) setIsCheckout(false)
      return updated
    })
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0)

  if (isCheckout) {
    return (
      <main className="min-h-screen bg-white py-6 text-zinc-900 transition-colors md:py-12 dark:bg-zinc-950 dark:text-zinc-50">
        <Checkout
          items={cart}
          onRemoveItem={removeCartItem}
          onBack={() => setIsCheckout(false)}
          onOrderComplete={() => setCart([])}
          venmoUsername={payment?.venmoUsername}
          venmoLink={payment?.venmoLink}
          qrCodeUrl={payment?.qrCodeUrl}
        />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white px-3 py-6 pb-28 text-zinc-900 transition-colors sm:px-4 sm:py-8 md:py-16 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-6xl">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-900 sm:mb-8 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
        </motion.div>

        <motion.div
          className="mb-8 text-center sm:mb-12"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <h1
            className={`${ingridDarling.className} text-6xl tracking-normal text-zinc-900 sm:text-8xl md:text-9xl dark:text-zinc-50`}
          >
            Gallery
          </h1>
          <p className="mt-2 px-2 text-xs text-zinc-500 sm:mt-3 sm:text-base dark:text-zinc-400">
            Select available pieces to purchase · USA &amp; Venmo only ·
            Shipping included
          </p>
        </motion.div>

        {/* Scrollable filter bar on narrow phones */}
        <motion.div
          className="mb-6 flex justify-center sm:mb-10"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <div className="max-w-full overflow-x-auto pb-1">
            <ToggleGroup
              type="single"
              className="w-max rounded-full border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900"
              value={key}
              onValueChange={(e) => e && setKey(e)}
            >
              <ToggleGroupItem
                value="all"
                className="whitespace-nowrap rounded-full px-3.5 text-xs text-zinc-600 data-[state=on]:bg-white data-[state=on]:text-zinc-900 data-[state=on]:shadow-sm sm:px-6 sm:text-sm dark:text-zinc-400 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50"
              >
                All
              </ToggleGroupItem>
              <ToggleGroupItem
                value="Illustration"
                className="whitespace-nowrap rounded-full px-3.5 text-xs text-zinc-600 data-[state=on]:bg-white data-[state=on]:text-zinc-900 data-[state=on]:shadow-sm sm:px-6 sm:text-sm dark:text-zinc-400 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50"
              >
                Illustration
              </ToggleGroupItem>
              <ToggleGroupItem
                value="Painting"
                className="whitespace-nowrap rounded-full px-3.5 text-xs text-zinc-600 data-[state=on]:bg-white data-[state=on]:text-zinc-900 data-[state=on]:shadow-sm sm:px-6 sm:text-sm dark:text-zinc-400 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50"
              >
                Watercolor
              </ToggleGroupItem>
              <ToggleGroupItem
                value="Drawing"
                className="whitespace-nowrap rounded-full px-3.5 text-xs text-zinc-600 data-[state=on]:bg-white data-[state=on]:text-zinc-900 data-[state=on]:shadow-sm sm:px-6 sm:text-sm dark:text-zinc-400 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50"
              >
                Drawing
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </motion.div>

        <FlipReveal
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4 md:gap-6"
          keys={[key]}
          showClass="flex"
          hideClass="hidden"
        >
          {images.map((work: any, i: number) => {
            const id = String(work.id ?? work.url)
            const isSelected = cart.some((item) => item.id === id)

            return (
              // @ts-ignore
              <FlipRevealItem key={i} flipKey={work.category}>
                <WorkCard
                  src={work.url}
                  alt={work.name}
                  title={work.name}
                  status={work.status}
                  subtitle={work.category}
                  price={parsePrice(work.price)}
                  isSelected={isSelected}
                  onToggleSelect={() => toggleCartItem(work)}
                  onClick={() => setSelectedImage(work)}
                />
              </FlipRevealItem>
            )
          })}
        </FlipReveal>
      </div>

      {/* Floating Checkout Bar */}
      <AnimatePresence>
        {cart.length > 0 && (
          <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6 sm:px-4">
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="pointer-events-auto w-full max-w-md"
            >
              <div className="flex items-center justify-between gap-3 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-white shadow-xl sm:gap-4 sm:px-5 sm:py-3 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 dark:bg-zinc-900/10">
                    <ShoppingBag className="h-4 w-4" />
                  </div>
                  <div className="text-xs leading-tight sm:text-sm">
                    <p className="font-semibold">
                      {cart.length} {cart.length === 1 ? "item" : "items"}{" "}
                      selected
                    </p>
                    <p className="text-[11px] text-zinc-300 sm:text-xs dark:text-zinc-600">
                      Total: ${cartTotal.toFixed(2)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCheckout(true)}
                  className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-transform active:scale-95 sm:px-5 sm:hover:scale-105 dark:bg-zinc-950 dark:text-white"
                >
                  Checkout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedImage && (
          <ImageModal
            item={selectedImage}
            onClose={() => setSelectedImage(null)}
          />
        )}
      </AnimatePresence>
    </main>
  )
}