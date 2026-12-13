package com.example.demo.infrastructure;

import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;

/**
 * I gjithe komunikimi me Stripe kalon nga kjo klase.
 * Perdorim Stripe Embedded Checkout: forma eshte brenda faqes tone, por te dhenat e kartes i mban Stripe.
 */
@Component
public class StripeGateway {

    public static final String CURRENCY = "eur";
    // Stripe kerkon minimum 30 minuta
    private static final Duration CHECKOUT_LIFETIME = Duration.ofMinutes(35);

    private final String secretKey;
    private final String webhookSecret;
    private final String frontendUrl;

    public StripeGateway(@Value("${stripe.secret-key:}") String secretKey,
                         @Value("${stripe.webhook-secret:}") String webhookSecret,
                         @Value("${app.frontend-url}") String frontendUrl) {
        this.secretKey = secretKey;
        this.webhookSecret = webhookSecret;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    public Session createDonationCheckout(Long donationId, long amountCents, String customerEmail) {
        return createCheckout("donationId", donationId, "/donations", amountCents, customerEmail,
                "Donacion per Second Chance");
    }

    // sponsorizimi: paguhet vetem muaji i pare
    public Session createSponsorshipCheckout(Long sponsorshipId, long amountCents, String customerEmail, String dogName) {
        return createCheckout("sponsorshipId", sponsorshipId, "/sponsorships", amountCents, customerEmail,
                "Sponsorizimi i " + dogName + " - muaji i pare");
    }

    private Session createCheckout(String key, Long refId, String path, long amountCents,
                                   String customerEmail, String productName) {
        String id = String.valueOf(refId);

        // embedded: forma e stripe hapet brenda faqes tone, pas pageses kthehet te return url
        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setUiMode(SessionCreateParams.UiMode.EMBEDDED_PAGE)
                .setReturnUrl(frontendUrl + path + "/success?" + key + "=" + id)
                .setCustomerEmail(customerEmail)
                .setClientReferenceId(id)
                .putMetadata(key, id)
                .setPaymentIntentData(SessionCreateParams.PaymentIntentData.builder()
                        .putMetadata(key, id)
                        .build())
                .setExpiresAt(Instant.now().plus(CHECKOUT_LIFETIME).getEpochSecond())
                .addLineItem(SessionCreateParams.LineItem.builder()
                        .setQuantity(1L)
                        .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency(CURRENCY)
                                .setUnitAmount(amountCents)
                                .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                        .setName(productName)
                                        .build())
                                .build())
                        .build())
                .build();

        try {
            return Session.create(params, options());
        } catch (StripeException e) {
            throw new PaymentProviderException("Sesioni i pageses nuk mund te krijohej.", e);
        }
    }

    // Gjithmone e lexojme sesionin direkt nga Stripe, jo nga te dhenat e webhook-ut
    public Session retrieveSession(String sessionId) {
        try {
            return Session.retrieve(sessionId, options());
        } catch (StripeException e) {
            throw new PaymentProviderException("Sesioni i pageses nuk mund te lexohej.", e);
        }
    }

    public void expireSession(Session session) {
        try {
            session.expire(options());
        } catch (StripeException e) {
            throw new PaymentProviderException("Sesioni i pageses nuk mund te mbyllej.", e);
        }
    }

    // Verifikon qe webhook-u vjen vertet nga Stripe (nenshkrimi me webhook secret)
    public Event verifyWebhook(String payload, String signatureHeader) {
        if (webhookSecret.isBlank()) {
            throw new IllegalStateException("STRIPE_WEBHOOK_SECRET nuk eshte konfiguruar.");
        }
        if (signatureHeader == null || signatureHeader.isBlank()) {
            throw new IllegalArgumentException("Mungon nenshkrimi i Stripe.");
        }
        try {
            return Webhook.constructEvent(payload, signatureHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            throw new IllegalArgumentException("Nenshkrimi i Stripe nuk eshte valid.");
        }
    }

    public String sessionIdFrom(Event event) {
        StripeObject object = event.getDataObjectDeserializer().getObject().orElse(null);
        if (object == null) {
            // Ndodh kur versioni i API-se ne Stripe Dashboard ndryshon nga ai i librarise
            try {
                object = event.getDataObjectDeserializer().deserializeUnsafe();
            } catch (EventDataObjectDeserializationException e) {
                throw new IllegalArgumentException("Eventi i Stripe nuk mund te lexohej.");
            }
        }
        if (!(object instanceof Session session)) {
            throw new IllegalArgumentException("Eventi i Stripe nuk permban sesion checkout.");
        }
        return session.getId();
    }

    private RequestOptions options() {
        if (secretKey.isBlank()) {
            throw new IllegalStateException("STRIPE_SECRET_KEY nuk eshte konfiguruar.");
        }
        return RequestOptions.builder().setApiKey(secretKey).build();
    }
}
