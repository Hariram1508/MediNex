
import { useEffect, useState } from 'react';
import api from '../services/api';

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMedicines = async () => {
    try {
      const response = await api.get('/medicines');
      setMedicines(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load medicines');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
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
