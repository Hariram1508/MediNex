
import { useEffect, useState } from 'react';
import api from '../services/api';

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/medicines')
      .then((response) => {
        if (active) setMedicines(response.data.data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Failed to load medicines');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p>Loading medicines...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold">Medicines</h1>

      {medicines.map((medicine) => (
        <div key={medicine._id} className="my-3 rounded-xl bg-white p-4 shadow">
          <h2 className="font-semibold">{medicine.name}</h2>
          <p>Quantity: {medicine.quantity}</p>
          <p>Price: ₹{medicine.price}</p>
        </div>
      ))}
    </div>
  );
}

export default Medicines;
