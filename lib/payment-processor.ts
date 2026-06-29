// Mock Interswitch Payment Processor
// In production, this would integrate with real Interswitch API

export interface PaymentRequest {
  reference: string;
  amount: number;
  buyerEmail: string;
  buyerPhone?: string;
  description: string;
}

export interface PaymentResponse {
  success: boolean;
  reference: string;
  authCode?: string;
  message: string;
  timestamp: Date;
}

// Simulate payment processing with randomized results
// 95% success rate to allow testing of failures
export async function processInterswitch(payload: PaymentRequest): Promise<PaymentResponse> {
  return new Promise((resolve) => {
    // Simulate network delay
    const delay = Math.random() * 2000 + 1000; // 1-3 seconds

    setTimeout(() => {
      // 95% success rate
      const isSuccessful = Math.random() < 0.95;

      if (isSuccessful) {
        resolve({
          success: true,
          reference: payload.reference,
          authCode: `AUTH${Math.random().toString(36).substring(7).toUpperCase()}`,
          message: 'Payment processed successfully',
          timestamp: new Date(),
        });
      } else {
        resolve({
          success: false,
          reference: payload.reference,
          message: 'Insufficient funds',
          timestamp: new Date(),
        });
      }
    }, delay);
  });
}

// Generate mock 3D Secure verification code
export function generate3DSecureCode(): string {
  return Math.random().toString(36).substring(2, 12).toUpperCase();
}

// Validate mock card details
export function validateCardDetails(cardNumber: string, expiryDate: string, cvv: string): boolean {
  // Basic validation for mock cards
  if (cardNumber.length !== 16) return false;
  if (cvv.length < 3 || cvv.length > 4) return false;
  if (!/^\d{2}\/\d{2}$/.test(expiryDate)) return false;

  // Mock card numbers that always succeed (for testing)
  const successCards = [
    '4111111111111111', // Visa
    '5555555555554444', // Mastercard
    '378282246310005',  // Amex
  ];

  return successCards.includes(cardNumber) || /^\d{16}$/.test(cardNumber);
}

// Get payment gateway status
export function getGatewayStatus(): {
  status: 'operational' | 'maintenance' | 'down';
  uptime: number;
} {
  // Always operational for demo
  return {
    status: 'operational',
    uptime: 99.9,
  };
}
