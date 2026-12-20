"use client"

import { useEffect, useState } from "react"
import { Homemade_Apple } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ShoppingBag, X } from "lucide-react"

import { CartWorkItem, Checkout } from "./checkout-block"
import { FlipReveal, FlipRevealItem } from "./ui/flip-reveal"
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group"
import { WorkCard } from "./work-card"


import { Ingrid_Darling } from 'next/font/google';

const ingridDarling = Ingrid_Darling({
  subsets: ['latin'],
  weight: '400', // Ingrid Darling only comes in weight 400
});


const homemadeApple = Homemade_Apple({
  subsets: ["latin"],
  weight: "400", // Homemade Apple only comes in weight 400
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="relative h-[90vh] w-full max-w-4xl p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={item.url}
          alt={item.name || item.title}
          fill
          className="rounded-lg object-contain"
          sizes="100vw"
        />
      </motion.div>

      <button
        onClick={onClose}
        className="absolute right-4 top-4 text-white/80 transition-colors hover:text-white"
        aria-label="Close image view"
      >
        <X size={24} />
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
      <main className="min-h-screen bg-white py-6 md:py-12">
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
    <main className="min-h-screen bg-white px-4 py-8 pb-28 md:py-16">
      <div className="mx-auto max-w-6xl">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
        </motion.div>

        <motion.div
          className="mb-12 text-center"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          {/* <h1
            className={`${homemadeApple.className} text-4xl tracking-tight text-foreground sm:text-5xl md:text-6xl`}
          >
            Gallery
          </h1> */}

         <h1
  className={`${ingridDarling.className} text-7xl tracking-normal text-foreground sm:text-8xl md:text-9xl`}
>
  Gallery
</h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Select available pieces to purchase · USA &amp; Venmo only ·
            Shipping included
          </p>
        </motion.div>

        <motion.div
          className="mb-10 flex justify-center"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <ToggleGroup
            type="single"
            className="rounded-full border bg-background p-1"
            value={key}
            onValueChange={(e) => e && setKey(e)}
          >
            <ToggleGroupItem
              value="all"
              className="rounded-full px-4 text-xs sm:px-6 sm:text-sm"
            >
              All
            </ToggleGroupItem>
            <ToggleGroupItem
              value="Illustration"
              className="rounded-full px-4 text-xs sm:px-6 sm:text-sm"
            >
              Illustration
            </ToggleGroupItem>
            <ToggleGroupItem
              value="Painting"
              className="rounded-full px-4 text-xs sm:px-6 sm:text-sm"
            >
              Watercolor
            </ToggleGroupItem>
            <ToggleGroupItem
              value="Drawing"
              className="rounded-full px-4 text-xs sm:px-6 sm:text-sm"
            >
              Drawing
            </ToggleGroupItem>
          </ToggleGroup>
        </motion.div>

        <FlipReveal
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:gap-6"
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
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
          >
            <div className="flex items-center justify-between gap-4 rounded-full bg-zinc-900 px-5 py-3 text-white shadow-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div className="text-sm leading-tight">
                  <p className="font-semibold">
                    {cart.length} {cart.length === 1 ? "item" : "items"}{" "}
                    selected
                  </p>
                  <p className="text-xs text-zinc-300">
                    Total: ${cartTotal.toFixed(2)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckout(true)}
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-zinc-900 transition-transform hover:scale-105 active:scale-95"
              >
                Checkout
              </button>
            </div>
          </motion.div>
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
