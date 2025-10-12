import express from 'express';
import { LoyaltyCustomer } from '../models/LoyaltyCustomer.js';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction.js';

const router = express.Router();

const TIERS = {
  APPRENTICE: {
    name: 'Apprentice',
    pointsPerDollar: 1,
  },
  MASTER: {
    name: 'Master',
    pointsPerDollar: 1.25,
    spendThreshold: 1000,
  },
};

const REWARDS = {
  FIVE_DOLLAR_OFF: {
    points: 250,
    description: '$5 off any retail purchase',
  },
  TEN_DOLLAR_OFF: {
    points: 500,
    description: '$10 off any retail purchase or 10% off processing',
  },
};

// --- Loyalty Customer Routes ---

// POST to sign up a new loyalty customer
router.post('/customers', async (req, res) => {
  try {
    const newCustomer = await LoyaltyCustomer.create(req.body);
    res.status(201).json(newCustomer);
  } catch (error) {
    res.status(400).json({ message: 'Error creating loyalty customer', error: error.message });
  }
});

// GET a loyalty customer by ID
router.get('/customers/:id', async (req, res) => {
  try {
    const customer = await LoyaltyCustomer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Loyalty customer not found' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching loyalty customer', error: error.message });
  }
});

// --- Loyalty Transaction Routes ---

// POST a new transaction to award points
router.post('/transactions', async (req, res) => {
  try {
    const { customerId, transactionAmount } = req.body;

    const customer = await LoyaltyCustomer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Loyalty customer not found' });
    }

    const tier = customer.current_tier === TIERS.MASTER.name ? TIERS.MASTER : TIERS.APPRENTICE;
    const pointsEarned = Math.floor(transactionAmount * tier.pointsPerDollar);

    const newTotalSpent = customer.total_spent + transactionAmount;
    const newPointsBalance = customer.points_balance + pointsEarned;

    let newTier = customer.current_tier;
    if (newTotalSpent >= TIERS.MASTER.spendThreshold) {
      newTier = TIERS.MASTER.name;
    }

    await customer.update({
      points_balance: newPointsBalance,
      total_spent: newTotalSpent,
      current_tier: newTier,
    });

    const newTransaction = await LoyaltyTransaction.create({
      customer_id: customerId,
      transaction_type: 'earn',
      points_changed: pointsEarned,
      transaction_amount: transactionAmount,
    });

    res.status(201).json(newTransaction);
  } catch (error) {
    res.status(400).json({ message: 'Error creating loyalty transaction', error: error.message });
  }
});

// --- Loyalty Redemption Routes ---

// POST to redeem points for a reward
router.post('/redeem', async (req, res) => {
  try {
    const { customerId, rewardId } = req.body;

    const customer = await LoyaltyCustomer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Loyalty customer not found' });
    }

    const reward = REWARDS[rewardId];
    if (!reward) {
      return res.status(400).json({ message: 'Invalid reward ID' });
    }

    if (customer.points_balance < reward.points) {
      return res.status(400).json({ message: 'Not enough points for this reward' });
    }

    const newPointsBalance = customer.points_balance - reward.points;
    await customer.update({ points_balance: newPointsBalance });

    const newTransaction = await LoyaltyTransaction.create({
      customer_id: customerId,
      transaction_type: 'redeem',
      points_changed: -reward.points,
      notes: reward.description,
    });

    res.status(200).json({ message: 'Points redeemed successfully', transaction: newTransaction });
  } catch (error) {
    res.status(400).json({ message: 'Error redeeming points', error: error.message });
  }
});

export default router;
