"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardFooter } from "@/registry/new-york/shadcn/ui/card";
import { Badge } from "@/registry/new-york/shadcn/ui/badge";
import { Input } from "@/registry/new-york/ui/textfield";
import { Label } from "@/registry/new-york/ui/field";
import { Checkbox } from "./checkbox";
import {
  MapPin,
  User,
  Mail,
  Phone,
  ShoppingBag,
  Check,
  ChevronLeft,
  Shield,
  AlertCircle,
  Copy,
  CheckCircle,
  ExternalLink,
  Smartphone,
  QrCode,
  CreditCard,
  Loader2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

export interface CartWorkItem {
  id: string;
  name: string;
  url: string;
  category?: string;
  price: number;
}

interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface CheckoutProps {
  items: CartWorkItem[];
  onRemoveItem: (id: string) => void;
  onBack: () => void;
  onOrderComplete?: () => void;
  venmoUsername?: string;
  venmoLink?: string;
  qrCodeUrl?: string;
  contactPhone?: string;
}

export function Checkout({
  items,
  onRemoveItem,
  onBack,
  onOrderComplete,
  venmoUsername = "your-venmo-handle",
  venmoLink,
  qrCodeUrl = "/IMG_2452.jpg",
  contactPhone = "",
}: CheckoutProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
  });

  const subtotal = items.reduce((sum, item) => sum + Number(item.price), 0);
  const total = subtotal;
  const formattedTotal = `$${total.toFixed(2)}`;
  const itemNamesNote = items.map((i) => i.name).join(", ");
  const paymentNote = `Order #${orderId}: ${itemNamesNote}`;

  const handleAddressChange = (field: keyof ShippingAddress, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const isShippingValid = Boolean(
    shippingAddress.firstName.trim() &&
    shippingAddress.lastName.trim() &&
    shippingAddress.email.trim() &&
    shippingAddress.address.trim() &&
    shippingAddress.city.trim() &&
    shippingAddress.state.trim() &&
    shippingAddress.zipCode.trim() &&
    agreeToTerms &&
    items.length > 0
  );

  console.log(isShippingValid)

  const handleContinueToPayment = async () => {
    if (!isShippingValid) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const generatedOrderId = `ART-${Date.now().toString().slice(-6)}`;

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: generatedOrderId,
          items,
          shippingAddress,
          subtotal,
          total,
          venmoUsername,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not send order confirmation email.");
      }

      setOrderId(generatedOrderId);
      setCurrentStep(2);
    } catch (err: any) {
      setSubmitError(
        err?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(venmoUsername);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const venmoSteps = [
    {
      number: 1,
      title: "Open Venmo App",
      description: "Launch the Venmo app on your phone.",
      icon: Smartphone,
    },
    {
      number: 2,
      title: "Search or Scan",
      description: `Search for @${venmoUsername} or scan the QR code below.`,
      icon: QrCode,
    },
    {
      number: 3,
      title: "Send Payment",
      description: `Send exactly ${formattedTotal} with note: "${paymentNote}"`,
      icon: CreditCard,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col items-start gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="flex items-center gap-1 pl-0"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Gallery
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Checkout</h1>
            <p className="text-sm text-muted-foreground">
              {currentStep === 1
                ? "Enter your US shipping information to reserve your pieces"
                : `Order #${orderId} reserved — complete payment via Venmo`}
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Shield className="h-3 w-3" />
          USA & Venmo Only
        </Badge>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-4 py-2">
        {[
          { step: 1, label: "Shipping & Info", icon: MapPin },
          { step: 2, label: "Venmo Payment", icon: CreditCard },
        ].map(({ step, label, icon: Icon }, idx) => (
          <div key={step} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors",
                currentStep >= step
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-border text-muted-foreground"
              )}
            >
              {currentStep > step ? (
                <Check className="h-4 w-4" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
            </div>
            <span
              className={cn(
                "text-sm font-medium",
                currentStep >= step ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {label}
            </span>
            {idx === 0 && (
              <div
                className={cn(
                  "h-0.5 w-10",
                  currentStep > 1 ? "bg-zinc-900" : "bg-border"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* USA & Venmo Policy Banner */}
      <Card className="border-2 border-amber-400 bg-amber-50 shadow-sm">
        <CardContent className="flex items-start gap-4 p-6">
          <AlertCircle className="mt-1 h-8 w-8 flex-shrink-0 text-amber-600" />
          <div className="space-y-2 text-amber-900">
            <p className="text-xl font-bold">Payment & Shipping Policy</p>
            <p className="text-base leading-relaxed text-amber-900">
              All sales must be within the <strong>United States (USA)</strong> and
              paid exclusively via <strong>Venmo</strong>. Once you continue to
              payment, confirmation emails will be sent to both you and the seller.
            </p>
            <p className="rounded-md bg-amber-100/80 px-3 py-2 text-base font-semibold text-amber-950">
              Payment must be made within 24 hours to secure your purchase.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Left Column */}
        <div className="lg:col-span-2">
          {currentStep === 1 ? (
            <Card>
              <CardHeader>
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <MapPin className="h-5 w-5" />
                  Shipping Information (USA Only)
                </h2>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      placeholder="John"
                      value={shippingAddress.firstName}
                      onChange={(e) =>
                        handleAddressChange("firstName", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      placeholder="Doe"
                      value={shippingAddress.lastName}
                      onChange={(e) =>
                        handleAddressChange("lastName", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={shippingAddress.email}
                      onChange={(e) =>
                        handleAddressChange("email", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={shippingAddress.phone}
                      onChange={(e) =>
                        handleAddressChange("phone", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    placeholder="123 Main Street"
                    value={shippingAddress.address}
                    onChange={(e) =>
                      handleAddressChange("address", e.target.value)
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      placeholder="Louisville"
                      value={shippingAddress.city}
                      onChange={(e) =>
                        handleAddressChange("city", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      placeholder="KY"
                      maxLength={2}
                      value={shippingAddress.state}
                      onChange={(e) =>
                        handleAddressChange("state", e.target.value.toUpperCase())
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="zipCode">ZIP Code *</Label>
                    <Input
                      id="zipCode"
                      placeholder="40202"
                      value={shippingAddress.zipCode}
                      onChange={(e) =>
                        handleAddressChange("zipCode", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2 border-t pt-4">
                  <Checkbox
                    id="agreeTerms"
                    checked={agreeToTerms}
                    onCheckedChange={(checked) =>
                      setAgreeToTerms(checked === true)
                    }
                  />
                  <Label
                    htmlFor="agreeTerms"
                    className="text-sm leading-relaxed"
                  >
                    I confirm this shipping address is within the{" "}
                    <strong>United States (USA)</strong> and understand that
                    payment must be sent via <strong>Venmo</strong>.
                  </Label>
                </div>

                {submitError && (
                  <p className="text-sm font-medium text-red-600">
                    {submitError}
                  </p>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleContinueToPayment}
                  disabled={!isShippingValid || isSubmitting}
                  className="ml-auto bg-zinc-900 text-white hover:bg-zinc-800"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Confirmation...
                    </>
                  ) : (
                    "Continue to Payment"
                  )}
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-xl font-semibold">
                    <CreditCard className="h-5 w-5" />
                    Complete Your Venmo Payment
                  </h2>
                  <Badge className="bg-green-600 text-white">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Emails Sent
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  A copy of these instructions was emailed to{" "}
                  <strong>{shippingAddress.email}</strong>. (if you don't see it be sure to check your spam/junk)
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Payment Summary */}
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-center">
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    Order #{orderId}
                  </p>
                  <p className="my-1 text-3xl font-bold text-zinc-900">
                    {formattedTotal}
                  </p>
                  <div className="space-y-1 text-base font-semibold text-zinc-800">
                    <p>USA Sales Only · Venmo Payment Required</p>
                    <p className="inline-block rounded-md bg-amber-100 px-2 py-0.5 text-amber-950">
                      Payment must be made within 24hrs to secure your purchase
                    </p>
                  </div>
                </div>

                {/* QR Code */}
                {qrCodeUrl && (
                  <motion.div
                    className="text-center"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <h4 className="mb-3 font-medium text-zinc-900">
                      Quick Pay with QR Code
                    </h4>
                    <div className="inline-block rounded-lg border-2 border-dashed border-zinc-300 bg-white p-4">
                      <Image
                        width={200}
                        height={200}
                        src={qrCodeUrl}
                        alt="Venmo QR Code"
                        className="mx-auto h-44 w-44"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Manual Venmo Username */}
                <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 p-4">
                  <div>
                    <p className="text-xs font-medium text-zinc-500">
                      Venmo Username
                    </p>
                    <p className="font-mono text-lg font-semibold text-zinc-900">
                      @{venmoUsername}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyUsername}
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1 h-3 w-3" />
                          Copy
                        </>
                      )}
                    </Button>
                    {venmoLink && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          window.open(venmoLink, "_blank", "noopener,noreferrer")
                        }
                      >
                        <ExternalLink className="mr-1 h-3 w-3" />
                        Open Venmo
                      </Button>
                    )}
                  </div>
                </div>

                {/* Step-by-Step Instructions */}
                <div className="space-y-3">
                  <h4 className="font-medium text-zinc-900">
                    Payment Instructions
                  </h4>
                  {venmoSteps.map((stepItem, index) => {
                    const IconComponent = stepItem.icon;
                    return (
                      <motion.div
                        key={stepItem.number}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.08 }}
                        className="flex items-start gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3"
                      >
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white">
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div>
                          <h5 className="font-medium text-zinc-900">
                            {stepItem.number}. {stepItem.title}
                          </h5>
                          <p className="text-sm text-zinc-600">
                            {stepItem.description}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="rounded-lg border-2 border-yellow-400 bg-yellow-50 p-6 text-yellow-900 shadow-sm">
                  <p className="mb-3 text-xl font-bold">Important Notes:</p>
                  <ul className="space-y-2 text-base leading-relaxed">
                    <li>
                      • All sales must be in the <strong>USA</strong> and paid via{" "}
                      <strong>Venmo</strong>.
                    </li>
                    <li>
                      • Include <strong>&quot;{paymentNote}&quot;</strong> in your note.
                    </li>
                    <li>
                      • Send exactly <strong>{formattedTotal}</strong>.
                    </li>
                    {/* <li>
                      • Questions? Contact us at <strong>{contactPhone}</strong>.
                    </li> */}
                  </ul>
                  <p className="mt-4 rounded-md bg-yellow-100/90 px-3 py-2 text-base font-semibold text-yellow-950">
                    Payment must be made within 24 hours to secure your purchase.
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full bg-zinc-900 text-white hover:bg-zinc-800"
                  onClick={() => {
                    onOrderComplete?.();
                    onBack();
                  }}
                >
                  Done — Return to Gallery
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>

        {/* Right Sidebar: Order Summary */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <h3 className="flex items-center gap-2 font-semibold">
                <ShoppingBag className="h-4 w-4" />
                Order Summary ({items.length})
              </h3>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={item.url}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">
                      ${Number(item.price).toFixed(2)}
                    </span>
                    {currentStep === 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-zinc-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <div className="flex flex-col gap-2 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total (Venmo)</span>
                  <span>{formattedTotal}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}