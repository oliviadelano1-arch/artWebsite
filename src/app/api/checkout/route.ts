

import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Resend } from "resend";
import { prisma } from "@/lib/db";
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, shippingAddress, subtotal, total, orderId, venmoUsername } = body;

    if (!items?.length || !shippingAddress?.email) {
      return NextResponse.json(
        { error: "Missing order items or buyer email." },
        { status: 400 }
      );
    }

    const sellerEmail = process.env.SELLER_EMAIL || "seller@example.com";
    const fromEmail = process.env.FROM_EMAIL || "onboarding@resend.dev";

    const itemsListHtml = items
      .map(
        (item: any) =>
          `<li style="margin-bottom:6px;"><strong>${item.name}</strong> (${item.category || "Artwork"}) — $${Number(
            item.price
          ).toFixed(2)}</li>`
      )
      .join("");

    const itemNamesNote = items.map((i: any) => i.name).join(", ");
    const addressHtml = `
      ${shippingAddress.firstName} ${shippingAddress.lastName}<br/>
      ${shippingAddress.address}<br/>
      ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}, USA<br/>
      Email: ${shippingAddress.email}<br/>
      Phone: ${shippingAddress.phone || "N/A"}
    `;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const unsubscribeUrl = `${siteUrl}/unsubscribe?email=${encodeURIComponent(
      shippingAddress.email
    )}`;

    // 1. Email to Buyer
await resend.emails.send({
  from: fromEmail,
  to: shippingAddress.email,
  subject: `Order #${orderId} Reserved — Complete Your Venmo Payment`,
  html: `
    <div style="font-family: sans-serif; color: #18181b; max-width: 600px; margin: 0 auto; font-size: 16px; line-height: 1.6;">
      <h2 style="font-size: 24px; margin-bottom: 12px;">Thank you for your order, ${shippingAddress.firstName}!</h2>
      <p style="font-size: 16px;">Your artwork order <strong>#${orderId}</strong> has been reserved. To finalize your purchase, please send payment via <strong>Venmo</strong>.</p>
      
      <div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 16px 20px; border-radius: 8px; font-size: 16px; line-height: 1.5; margin: 20px 0; color: #78350f;">
        <p style="margin: 0 0 8px 0;">
          <strong>Important:</strong> All sales are final, must ship within the <strong>United States (USA) only</strong>, and must be paid via <strong>Venmo</strong>.
        </p>
        <p style="margin: 0; background: #fde68a; padding: 8px 12px; border-radius: 6px; font-weight: bold; color: #451a03;">
          Payment must be made within 24 hours to secure your purchase.
        </p>
      </div>

      <h3 style="font-size: 20px; margin-top: 24px;">Order Items</h3>
      <ul style="font-size: 16px; padding-left: 20px;">${itemsListHtml}</ul>
      <p style="font-size: 16px;"><strong>Subtotal:</strong> $${Number(subtotal).toFixed(2)}</p>
      <p style="font-size: 22px; margin: 12px 0;"><strong>Total Due:</strong> $${Number(total).toFixed(2)}</p>

      <h3 style="font-size: 20px; margin-top: 24px;">How to Pay via Venmo</h3>
      <ol style="font-size: 16px; padding-left: 20px;">
        <li style="margin-bottom: 8px;">Open the Venmo app.</li>
        <li style="margin-bottom: 8px;">Send exactly <strong>$${Number(total).toFixed(2)}</strong> to <strong>@${venmoUsername}</strong>.</li>
        <li style="margin-bottom: 8px;">Include this in your payment note: <code style="background: #f4f4f5; padding: 2px 6px; border-radius: 4px; font-size: 15px;">Order #${orderId}: ${itemNamesNote}</code></li>
      </ol>

      <h3 style="font-size: 20px; margin-top: 24px;">Shipping Address</h3>
      <p style="font-size: 16px;">${addressHtml}</p>

      <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 24px 0;" />
      <p style="font-size: 14px; color: #71717a; text-align: center;">
        Don&apos;t want to receive future emails from us?
        <a href="${unsubscribeUrl}" style="color: #71717a; text-decoration: underline;">Unsubscribe</a>
      </p>
    </div>
  `,
});

    // 2. Email to Seller
    await resend.emails.send({
      from: fromEmail,
      to: sellerEmail,
      subject: `New Artwork Order #${orderId} — $${Number(total).toFixed(2)} (Pending Venmo)`,
      html: `
        <div style="font-family: sans-serif; color: #18181b; max-width: 600px; margin: 0 auto;">
          <h2>New Order Received (#${orderId})</h2>
          <p>A buyer has submitted a checkout request. Watch Venmo (<strong>@${venmoUsername}</strong>) for a payment of <strong>$${Number(total).toFixed(2)}</strong>.</p>
          <h3>Items Requested</h3>
          <ul>${itemsListHtml}</ul>
          <p><strong>Total:</strong> $${Number(total).toFixed(2)}</p>
          <h3>Buyer & Shipping Info</h3>
          <p>${addressHtml}</p>
          <p><strong>Note expected on Venmo:</strong> <code>Order #${orderId}: ${itemNamesNote}</code></p>
        </div>
      `,
    });

    // 3. Update all purchased items' status to pending_sale in Prisma
    const itemIds = items.map((item: any) => item.id).filter(Boolean);

    if (itemIds.length > 0) {
      await prisma.image.updateMany({
        where: {
          id: { in: itemIds },
          status: "for_sale", // safety check so already-sold items aren't overwritten
        },
        data: {
          status: "pending_sale",
        },
      });
    }

    // Refresh cached server component data
    revalidatePath("/");
    revalidatePath("/works"); // replace with your actual route if different

    return NextResponse.json({ success: true, orderId });
  } catch (error) {
    console.error("Resend checkout email error:", error);
    return NextResponse.json(
      { error: "Failed to send confirmation emails." },
      { status: 500 }
    );
  }
}