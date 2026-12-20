"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./dialog"
import { Button } from "./ui/button"
import { Badge } from "../badge"
import { Card, CardContent } from "../card"
import {
  Copy,
  ExternalLink,
  CheckCircle,
  Clock,
  AlertCircle,
  Smartphone,
  QrCode,
  CreditCard,
} from "lucide-react"
import Image from "next/image"

interface VenmoPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  amount: string
  programTitle: string
  venmoUsername: string
  venmoLink?: string
  qrCodeUrl?: string
  contactPhone?: string
}

export function VenmoPaymentModal({
  isOpen,
  onClose,
  amount,
  programTitle,
  venmoUsername,
  venmoLink,
  qrCodeUrl,
  contactPhone = "",
}: VenmoPaymentModalProps) {
  const [copied, setCopied] = useState(false)
  const [step, setStep] = useState(1)

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(venmoUsername)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const handleVenmoLink = () => {
    if (venmoLink) {
      window.open(venmoLink, "_blank", "noopener,noreferrer")
    }
  }

  const handleClose = () => {
    setStep(1)
    onClose()
  }

  const steps = [
    {
      number: 1,
      title: "Open Venmo App",
      description: "Launch the Venmo app on your phone",
      icon: Smartphone,
    },
    {
      number: 2,
      title: "Search or Scan",
      description: `Search for @${venmoUsername} or scan the QR code`,
      icon: QrCode,
    },
    {
      number: 3,
      title: "Send Payment",
      description: `Send exactly ${amount} with note: "${programTitle}"`,
      icon: CreditCard,
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="mx-auto max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900">
              <CreditCard className="h-4 w-4 text-white" />
            </div>
            Complete Your Purchase
          </DialogTitle>
          <DialogDescription>
            Reserve this piece securely with Venmo payment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Summary */}
          <Card className="border-zinc-200 bg-zinc-50">
            <CardContent className="p-4">
              <div className="text-center">
                <h3 className="font-semibold text-zinc-900">{programTitle}</h3>
                <div className="my-2 text-3xl font-bold text-zinc-900">
                  {amount}
                </div>
                <Badge variant="secondary" className="text-xs">
                  <CheckCircle className="mr-1 h-3 w-3" />
                  Original Artwork
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* QR Code Section */}
          {qrCodeUrl && (
            <motion.div
              className="text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <h4 className="mb-3 font-medium text-zinc-900">
                Quick Pay with QR Code
              </h4>
              <div className="inline-block rounded-lg border-2 border-dashed border-zinc-300 bg-white p-4">
                <Image
                  width={500}
                  height={500}
                  src={qrCodeUrl || "/placeholder.svg"}
                  alt="Venmo QR Code"
                  className="mx-auto h-44 w-44"
                />
              </div>
              <p className="mt-2 text-xs text-zinc-600">
                Scan with your Venmo app camera
              </p>
            </motion.div>
          )}

          {/* Manual Payment Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-zinc-900">Or Pay Manually</h4>
              <Badge variant="outline" className="text-xs">
                <Clock className="mr-1 h-3 w-3" />
                2-3 minutes
              </Badge>
            </div>

            {/* Venmo Username */}
            <Card className="border-zinc-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-zinc-700">
                      Venmo Username
                    </p>
                    <p className="font-mono text-lg text-zinc-900">
                      @{venmoUsername}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyUsername}
                      className="flex items-center gap-1 bg-transparent"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="h-3 w-3" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </Button>
                    {venmoLink && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleVenmoLink}
                        className="flex items-center gap-1 bg-transparent"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step-by-Step Instructions */}
            <div className="space-y-3">
              <h5 className="font-medium text-zinc-900">
                Payment Instructions
              </h5>
              {steps.map((stepItem, index) => {
                const IconComponent = stepItem.icon
                return (
                  <motion.div
                    key={stepItem.number}
                    className={`flex items-start gap-3 rounded-lg border p-3 ${
                      step >= stepItem.number
                        ? "border-green-200 bg-green-50"
                        : "border-zinc-200 bg-zinc-50"
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <div
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                        step >= stepItem.number
                          ? "bg-green-600 text-white"
                          : "bg-zinc-300 text-zinc-600"
                      }`}
                    >
                      {step > stepItem.number ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <IconComponent className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h6 className="font-medium text-zinc-900">
                        {stepItem.title}
                      </h6>
                      <p className="text-sm text-zinc-600">
                        {stepItem.description}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Important Notes */}
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-yellow-600" />
                  <div className="text-sm">
                    <p className="mb-1 font-medium text-yellow-800">
                      Important Notes:
                    </p>
                    <ul className="space-y-1 text-xs text-yellow-700">
                      <li>
                        • Include &quot;{programTitle}&quot; in your payment
                        note
                      </li>
                      <li>• Send exactly {amount}</li>
                      <li>• Questions? Contact us at {contactPhone}</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1 bg-transparent"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                step === 3 ? handleClose() : setStep((prev) => prev + 1)
              }
              className="flex-1 bg-zinc-900 text-white hover:bg-zinc-800"
            >
              {step === 3 ? "Done" : `Step ${step + 1}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}