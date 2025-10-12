import express from 'express';
import nodemailer from 'nodemailer';
import { Campaign } from '../models/Campaign.js';
import { CustomerList } from '../models/CustomerList.js';
import { EmailTemplate } from '../models/EmailTemplate.js';
import { Loyalty } from '../models/Loyalty.js';

const router = express.Router();

// Configure Nodemailer transporter
// Note: In a real application, use environment variables for sensitive data
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
  }
});

// --- Campaign Routes ---

// GET all campaigns
router.get('/campaigns', async (req, res) => {
  try {
    const campaigns = await Campaign.findAll();
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching campaigns', error: error.message });
  }
});

// GET a single campaign by ID
router.get('/campaigns/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching campaign', error: error.message });
  }
});

// POST a new campaign
router.post('/campaigns', async (req, res) => {
  try {
    const newCampaign = await Campaign.create(req.body);
    res.status(201).json(newCampaign);
  } catch (error) {
    res.status(400).json({ message: 'Error creating campaign', error: error.message });
  }
});

// PUT to update a campaign
router.put('/campaigns/:id', async (req, res) => {
  try {
    let campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    campaign = await campaign.update(req.body);
    res.json(campaign);
  } catch (error) {
    res.status(400).json({ message: 'Error updating campaign', error: error.message });
  }
});

// DELETE a campaign
router.delete('/campaigns/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    await campaign.delete();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error deleting campaign', error: error.message });
  }
});

// POST to send a campaign
router.post('/campaigns/:id/send', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const customerList = await CustomerList.findById(campaign.customer_list_id);
    if (!customerList) {
      return res.status(404).json({ message: 'Customer list not found' });
    }

    const customers = await customerList.getCustomers();
    if (!customers || customers.length === 0) {
      return res.status(404).json({ message: 'Customer list is empty' });
    }

    let subject = campaign.subject;
    let body = campaign.body;

    if (campaign.template_id) {
      const emailTemplate = await EmailTemplate.findById(campaign.template_id);
      if (emailTemplate) {
        subject = emailTemplate.subject;
        body = emailTemplate.body;
      }
    }

    if (!subject || !body) {
      return res.status(400).json({ message: 'Campaign subject and body cannot be empty.' });
    }

    const mailOptions = {
      from: '"Walnut Valley Meat Market" <noreply@walnutvalleymeats.com>',
      to: customers.map(c => c.email).join(','),
      subject,
      html: body,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Campaign sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error sending campaign', error: error.message });
  }
});

// --- Customer List Routes ---

// GET all customer lists
router.get('/customer-lists', async (req, res) => {
  try {
    const lists = await CustomerList.findAll();
    res.json(lists);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching customer lists', error: error.message });
  }
});

// GET a single customer list by ID
router.get('/customer-lists/:id', async (req, res) => {
  try {
    const list = await CustomerList.findById(req.params.id);
    if (!list) {
      return res.status(404).json({ message: 'Customer list not found' });
    }
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching customer list', error: error.message });
  }
});

// POST a new customer list
router.post('/customer-lists', async (req, res) => {
  try {
    const newList = await CustomerList.create(req.body);
    res.status(201).json(newList);
  } catch (error) {
    res.status(400).json({ message: 'Error creating customer list', error: error.message });
  }
});

// PUT to update a customer list
router.put('/customer-lists/:id', async (req, res) => {
  try {
    let list = await CustomerList.findById(req.params.id);
    if (!list) {
      return res.status(404).json({ message: 'Customer list not found' });
    }
    list = await list.update(req.body);
    res.json(list);
  } catch (error) {
    res.status(400).json({ message: 'Error updating customer list', error: error.message });
  }
});

// DELETE a customer list
router.delete('/customer-lists/:id', async (req, res) => {
  try {
    const list = await CustomerList.findById(req.params.id);
    if (!list) {
      return res.status(404).json({ message: 'Customer list not found' });
    }
    await list.delete();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error deleting customer list', error: error.message });
  }
});


// --- Email Template Routes ---

// GET all email templates
router.get('/email-templates', async (req, res) => {
  try {
    const templates = await EmailTemplate.findAll();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching email templates', error: error.message });
  }
});

// GET a single email template by ID
router.get('/email-templates/:id', async (req, res) => {
  try {
    const template = await EmailTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Email template not found' });
    }
    res.json(template);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching email template', error: error.message });
  }
});

// POST a new email template
router.post('/email-templates', async (req, res) => {
  try {
    const newTemplate = await EmailTemplate.create(req.body);
    res.status(201).json(newTemplate);
  } catch (error) {
    res.status(400).json({ message: 'Error creating email template', error: error.message });
  }
});

// PUT to update an email template
router.put('/email-templates/:id', async (req, res) => {
  try {
    let template = await EmailTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Email template not found' });
    }
    template = await template.update(req.body);
    res.json(template);
  } catch (error) {
    res.status(400).json({ message: 'Error updating email template', error: error.message });
  }
});

// DELETE an email template
router.delete('/email-templates/:id', async (req, res) => {
  try {
    const template = await EmailTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Email template not found' });
    }
    await template.delete();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error deleting email template', error: error.message });
  }
});

// --- Loyalty Program Routes ---

// GET loyalty points for a customer
router.get('/loyalty/:customerId', async (req, res) => {
  try {
    const loyalty = await Loyalty.findByCustomerId(req.params.customerId);
    if (!loyalty) {
      // If no loyalty record, return 0 points
      return res.json({ customer_id: req.params.customerId, points: 0 });
    }
    res.json(loyalty);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching loyalty points', error: error.message });
  }
});

// POST to add loyalty points for a customer
router.post('/loyalty/:customerId/add', async (req, res) => {
  try {
    const { points } = req.body;
    if (!points || points <= 0) {
      return res.status(400).json({ message: 'Invalid number of points' });
    }

    let loyalty = await Loyalty.findByCustomerId(req.params.customerId);
    if (!loyalty) {
      loyalty = await Loyalty.create({ customer_id: req.params.customerId, points });
    } else {
      loyalty = await loyalty.addPoints(points);
    }

    res.json(loyalty);
  } catch (error) {
    res.status(400).json({ message: 'Error adding loyalty points', error: error.message });
  }
});

export default router;
