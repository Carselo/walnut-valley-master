import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);

  useEffect(() => {
    // In a real application, you would fetch the loyalty points from your backend
    // For now, we'll just simulate it with a static value.
    if (currentUser) {
      // Let's assume we have a function to get loyalty points
      // getLoyaltyPoints(currentUser.uid).then(points => setLoyaltyPoints(points));
      setLoyaltyPoints(125); // Example points
    }
  }, [currentUser]);

  if (!currentUser) {
    return <p>Please log in to see your profile.</p>;
  }

  return (
    <div>
      <h2>Your Profile</h2>
      <p><strong>Email:</strong> {currentUser.email}</p>
      <p><strong>Loyalty Points:</strong> {loyaltyPoints}</p>
    </div>
  );
};

export default ProfilePage;