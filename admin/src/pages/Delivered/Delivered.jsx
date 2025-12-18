import React, { useEffect, useState } from 'react'
import './Delivered.css'
import axios from 'axios'
import { toast } from 'react-toastify';
import { assets } from './../../../../frontend/src/assets/assets';

const Delivered = ({url}) => {
  const [orders, setOrders] = useState([])

  const fetchDelivered = async () =>{
    try{
      const response = await axios.get(url+"/api/order/list");
      if(response.data.success){
        const delivered = response.data.data.filter(o => (o.status||'').toLowerCase() === 'delivered');
        setOrders(delivered);
      }else{
        toast.error('Failed to fetch orders')
      }
    }catch(err){
      console.error(err); toast.error('Error fetching delivered orders')
    }
  }

  useEffect(()=>{ fetchDelivered() },[])

  return (
    <div className='delivered-page'>
      <h3>Delivered Orders History</h3>
      <div className='delivered-list'>
        {orders.length===0 && <p>No delivered orders yet.</p>}
        {orders.map((order, idx)=> (
          <div className='delivered-item' key={idx}>
            <img src={assets.parcel_icon} alt="" />
            <div className='delivered-info'>
              <p className='delivered-items'>{order.items.map((it,i)=> i===order.items.length-1? it.name+" x "+it.quantity: it.name+" x "+it.quantity+", ")}</p>
              <p className='delivered-customer'>{order.address?.firstName || ''} {order.address?.lastName || ''}</p>
              <p className='delivered-amount'><strong>₹</strong>{order.amount}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Delivered
