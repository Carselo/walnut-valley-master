import React, { useState } from 'react';

const MarketingCampaigns = () => {
  const [campaign, setCampaign] = useState({
    name: '',
    subject: '',
    body: '',
    segment: 'all',
    scheduleDate: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCampaign({ ...campaign, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Logic to send or schedule the campaign would go here
    console.log('Campaign details:', campaign);
    alert('Campaign has been scheduled/sent!');
  };

  return (
    <div>
      <h2>Create New Marketing Campaign</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Campaign Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={campaign.name}
            onChange={handleInputChange}
            required
          />
        </div>
        <div>
          <label htmlFor="subject">Email Subject:</label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={campaign.subject}
            onChange={handleInputChange}
            required
          />
        </div>
        <div>
          <label htmlFor="body">Email Body:</label>
          <textarea
            id="body"
            name="body"
            value={campaign.body}
            onChange={handleInputChange}
            rows="10"
            required
          ></textarea>
        </div>
        <div>
          <label htmlFor="segment">Customer Segment:</label>
          <select
            id="segment"
            name="segment"
            value={campaign.segment}
            onChange={handleInputChange}
          >
            <option value="all">All Customers</option>
            <option value="new">New Customers</option>
            <option value="repeat">Repeat Customers</option>
            <option value="high-spenders">High Spenders</option>
          </select>
        </div>
        <div>
          <label htmlFor="scheduleDate">Schedule Date (optional):</label>
          <input
            type="datetime-local"
            id="scheduleDate"
            name="scheduleDate"
            value={campaign.scheduleDate}
            onChange={handleInputChange}
          />
        </div>
        <button type="submit">Schedule/Send Campaign</button>
      </form>
    </div>
  );
};

export default MarketingCampaigns;