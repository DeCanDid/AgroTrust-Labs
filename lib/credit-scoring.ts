import User from './models/User';
import CreditHistory from './models/CreditHistory';
import Transaction from './models/Transaction';

export async function calculateCreditScore(userId: string): Promise<number> {
  try {
    // Fetch user transaction history
    const transactions = await Transaction.find({
      $or: [{ buyerId: userId }, { farmerId: userId }],
    });

    // Fetch user credit history
    const user = await User.findById(userId);

    if (!user) {
      return 0;
    }

    // Base score
    let score = 50;

    // Completed transactions boost (+2 per transaction, max 20)
    const completedCount = transactions.filter((t) => t.status === 'completed').length;
    score += Math.min(completedCount * 2, 20);

    // Failed transactions penalty (-5 per transaction, min 0)
    const failedCount = transactions.filter((t) => t.status === 'cancelled').length;
    score -= failedCount * 5;

    // Disputed transactions penalty (-10 per dispute)
    const disputedCount = transactions.filter((t) => t.status === 'disputed').length;
    score -= disputedCount * 10;

    // Success rate bonus
    const totalTransactions = user.totalTransactions || 0;
    const successfulTransactions = user.successfulTransactions || 0;

    if (totalTransactions > 0) {
      const successRate = successfulTransactions / totalTransactions;
      if (successRate >= 0.95) {
        score += 20;
      } else if (successRate >= 0.80) {
        score += 15;
      } else if (successRate >= 0.70) {
        score += 10;
      }
    }

    // Account age bonus (1 point per month, max 10)
    const accountAge = new Date().getTime() - new Date(user.createdAt).getTime();
    const monthsOld = accountAge / (1000 * 60 * 60 * 24 * 30);
    score += Math.min(Math.floor(monthsOld), 10);

    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, score));
  } catch (error) {
    console.error('Error calculating credit score:', error);
    return 0;
  }
}

export async function updateCreditScore(
  userId: string,
  action: 'transaction_completed' | 'transaction_failed' | 'dispute_resolved' | 'dispute_lost',
  reason: string,
  relatedId?: string
): Promise<number> {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return 0;
    }

    const previousScore = user.creditScore || 0;
    let pointsChange = 0;

    switch (action) {
      case 'transaction_completed':
        pointsChange = 5;
        break;
      case 'transaction_failed':
        pointsChange = -5;
        break;
      case 'dispute_resolved':
        pointsChange = -10;
        break;
      case 'dispute_lost':
        pointsChange = -15;
        break;
    }

    const newScore = Math.max(0, Math.min(100, previousScore + pointsChange));

    // Update user credit score
    user.creditScore = newScore;
    await user.save();

    // Record in history
    await CreditHistory.create({
      userId,
      action,
      points: pointsChange,
      previousScore,
      newScore,
      reason,
      relatedId,
    });

    return newScore;
  } catch (error) {
    console.error('Error updating credit score:', error);
    return 0;
  }
}

export function getCreditScoreBadge(score: number): {
  level: string;
  color: string;
  description: string;
} {
  if (score >= 85) {
    return {
      level: 'Excellent',
      color: 'text-green-600',
      description: 'Highly trusted trader',
    };
  } else if (score >= 70) {
    return {
      level: 'Good',
      color: 'text-blue-600',
      description: 'Reliable trader',
    };
  } else if (score >= 50) {
    return {
      level: 'Fair',
      color: 'text-yellow-600',
      description: 'Standard trader',
    };
  } else if (score >= 30) {
    return {
      level: 'Poor',
      color: 'text-orange-600',
      description: 'At-risk trader',
    };
  } else {
    return {
      level: 'Critical',
      color: 'text-red-600',
      description: 'High-risk trader',
    };
  }
}
