package com.example.demo.infrastructure;

/** Stripe nuk u pergjigj ose ktheu gabim. */
public class PaymentProviderException extends RuntimeException {
    public PaymentProviderException(String message, Throwable cause) {
        super(message, cause);
    }
}
