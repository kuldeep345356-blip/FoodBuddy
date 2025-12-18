import React, { useContext, useEffect, useState } from 'react'
import './MyOrders.css'
import { StoreContext } from './../../components/context/StoreContext';
import axios from 'axios';
import { assets } from './../../assets/assets';

const MyOrders = () => {

const {url, token} = useContext(StoreContext);
const [data, setData] = useState([]);
const [pendingOrders, setPendingOrders] = useState([]);
const [deliveredOrders, setDeliveredOrders] = useState([]);
const [showTrackModal, setShowTrackModal] = useState(false);
const [selectedOrder, setSelectedOrder] = useState(null);

const fetchOrders = async () =>{
    try{
        const response = await axios.post(url+'/api/order/userorders',{},{headers:{token}})
        const orders = response.data.data || [];
        setData(orders);
        const delivered = orders.filter(o => (o.status || '').toLowerCase() === 'delivered');
        const pending = orders.filter(o => (o.status || '').toLowerCase() !== 'delivered');
        setDeliveredOrders(delivered);
        setPendingOrders(pending);
    }catch(err){
        console.error('Error fetching orders:', err);
    }
}

// Polling to keep orders in sync so delivered orders move automatically
useEffect(()=>{
    if(!token) return;
    const id = setInterval(()=>{
        fetchOrders();
    },15000); // every 15 seconds
    return ()=> clearInterval(id);
},[token]);

// removed removeOrder: deletion from history is disabled; we show date/time instead

const formatOrderDate = (d) => {
    if(!d) return '';
    const date = new Date(d);
    try{
        return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    }catch(e){
        return date.toLocaleString();
    }
}

useEffect(()=>{
    if(token){
        fetchOrders();
    }
},[token])

const getOrderStatus = (statusText) => {
    const statusMap = {
        "Food Processing": 0,
        "Out for delivery": 1,
        "Delivered": 2,
    };
    return statusMap[statusText] !== undefined ? statusMap[statusText] : 0;
}

const openTrackModal = (order) => {
    setSelectedOrder(order);
    setShowTrackModal(true);
}

const closeTrackModal = () => {
    setShowTrackModal(false);
    setSelectedOrder(null);
}

  return (
    <div className='my-orders'>
        <h2>My Orders</h2>
        <div className="container">
            {pendingOrders.length === 0 && <p>No active orders. Delivered orders are in Order History below.</p>}
            {pendingOrders.map((order, index)=>{
                    return (
                        <div key={index} className="my-orders-order">
                            <img src={assets.parcel_icon} alt="" />
                            <p className="items-list">{order.items.map((item, idx)=> (idx === order.items.length-1 ? item.name+" x "+item.quantity : item.name+" x "+item.quantity+","))}</p>
                            <p style={{background: "#d1fae5", textAlign: "center", paddingTop: "2px", paddingBottom: "2px"}}>Rs. {order.amount}</p>
                            <p>Items: {order.items.length}</p>
                            <p><span>&#x25cf;</span><b>{order.status}</b></p>
                            <button onClick={() => openTrackModal(order)} style={{background: "#ff6b4a", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", marginLeft: "6px"}}>Track</button>

                        </div>
                    )
            })}
        </div>

        {/* Order History Section */}
        <div style={{marginTop: '30px'}}>
            <h3>Order History (Delivered)</h3>
            <div className="container">
                {deliveredOrders.length === 0 && <p>No delivered orders yet.</p>}
                {deliveredOrders.map((order, index)=> (
                    <div key={index} className="my-orders-order" style={{opacity: 0.95}}>
                        <img src={assets.parcel_icon} alt="" />
                        <p className="items-list">{order.items.map((item, idx)=> (idx === order.items.length-1 ? item.name+" x "+item.quantity : item.name+" x "+item.quantity+","))}</p>
                        <p style={{background: "#d1fae5", textAlign: "center", paddingTop: "2px", paddingBottom: "2px"}}>Rs. {order.amount}</p>
                        <p>Items: {order.items.length}</p>
                        <p><span style={{color: '#10b981'}}>&#x25cf;</span><b>Delivered</b></p>
                        <p className="order-date">{formatOrderDate(order.date)}</p>
                    </div>
                ))}
            </div>
        </div>

        {showTrackModal && selectedOrder && (
            <div className="track-modal-overlay">
                <div className="track-modal">
                    <div className="track-modal-header">
                        <h3>Track Your Order</h3>
                    </div>
                    <div className="track-modal-body">
                        <div className="tracking-steps">
                            <div className={`step ${getOrderStatus(selectedOrder.status) >= 0 ? 'active' : ''}`}>
                                <div className="step-circle">1</div>
                                <p className="step-title">Order Confirmed</p>
                                <p className="step-desc">Your order has been confirmed</p>
                            </div>
                            <div className={`connector ${getOrderStatus(selectedOrder.status) >= 1 ? 'active' : ''}`}></div>
                            <div className={`step ${getOrderStatus(selectedOrder.status) >= 1 ? 'active' : ''}`}>
                                <div className="step-circle">2</div>
                                <p className="step-title">Out for Delivery</p>
                                <p className="step-desc">Your order is on the way</p>
                            </div>
                            <div className={`connector ${getOrderStatus(selectedOrder.status) >= 2 ? 'active' : ''}`}></div>
                            <div className={`step ${getOrderStatus(selectedOrder.status) >= 2 ? 'active' : ''}`}>
                                <div className="step-circle">3</div>
                                <p className="step-title">Delivered</p>
                                <p className="step-desc">Order delivered successfully</p>
                            </div>
                        </div>
                        <div className="order-details">
                            <p><b>Order Status:</b> {selectedOrder.status}</p>
                            <p><b>Total Amount:</b> <strong>₹</strong>{selectedOrder.amount}</p>
                            <p><b>Items:</b> {selectedOrder.items.length}</p>
                        </div>
                    </div>
                    <button className="close-modal-btn" onClick={closeTrackModal}>Close</button>
                </div>
            </div>
        )}
    </div>
  )
}

export default MyOrders