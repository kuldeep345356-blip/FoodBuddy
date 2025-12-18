import React, { useEffect, useState } from 'react'
import './List.css'
import { assets } from '../../assets/assets'
import axios from 'axios'
import { toast } from 'react-toastify';

const List = ({url}) => {

  const [list, setList] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editImage, setEditImage] = useState(false);

  const fetchList = async () =>{
    const response = await axios.get(`${url}/api/food/list`)
   
    if(response.data.success){
      setList(response.data.data)
    }
    else{
      toast.error("Error")
    }
  }

  const removeFood = async (foodId) =>{

    try {
      const response = await axios.post(`${url}/api/food/remove`, { id: foodId });
      await fetchList();
      
      if (response.data.success) {
        toast.success(response.data.message);
      } else {
        throw new Error(response.data.message || 'Error occurred while removing food.');
      }
    } catch (error) {
      console.log(error);
      
      // Check if the error has a message and display it in the toast.
      const errorMessage = error.response?.data?.message || error.message || 'An unexpected error occurred.';
      toast.error(errorMessage);
    }
    
  }

  const openEdit = (item) =>{
    // prepare selected item for editing
    setSelectedItem({
      _id: item._id,
      name: item.name || '',
      description: item.description || '',
      price: item.price || '',
      category: item.category || 'Salad',
      image: item.image || ''
    })
    setEditImage(false)
    setShowEditModal(true)
  }

  const closeEdit = () =>{
    setShowEditModal(false)
    setSelectedItem(null)
    setEditImage(false)
  }

  const onEditChange = (e) =>{
    const name = e.target.name;
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setSelectedItem(prev=> ({...prev, [name]: value}))
  }

  const onEditImageChange = (e) =>{
    const file = e.target.files[0]
    if(file){
      setEditImage(file)
    }
  }

  const updateFood = async (e) =>{
    e.preventDefault();
    try{
      const formData = new FormData();
      formData.append('id', selectedItem._id);
      formData.append('name', selectedItem.name);
      formData.append('description', selectedItem.description);
      formData.append('price', Number(selectedItem.price));
      formData.append('category', selectedItem.category);
      if(editImage){
        formData.append('image', editImage);
      }
      const response = await axios.put(`${url}/api/food/update`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if(response.data.success){
        toast.success(response.data.message || 'Updated successfully');
        closeEdit();
        await fetchList();
      } else {
        toast.error(response.data.message || 'Update failed');
      }
    }catch(error){
      console.error(error);
      const errorMessage = error.response?.data?.message || error.message || 'An unexpected error occurred.';
      toast.error(errorMessage);
    }
  }

  useEffect(()=>{
    fetchList();
  },[])
  return (
    <div className='list add flex-col'>
      <p>All Foods List</p>
      <div className="list-table">
        <div className="list-table-format title">
            <b>Image</b>
            <b>Name</b>
            <b>Category</b>
            <b>Price</b>
            <b>Action</b>
        </div>
        {list.map((item,index)=>{
          return(
            <div key={index} className="list-table-format">
              <img src={item.image} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p><strong>₹</strong>{item.price}</p>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <p onClick={()=> openEdit(item)} className='cursor'>Edit</p>
                <p onClick={()=> removeFood(item._id)} className='cursor'>X</p>
              </div>
            </div>
          )
        })}
      </div>

      {showEditModal && selectedItem && (
        <div className="edit-modal-overlay">
          <div className="edit-modal">
            <h3>Update Product</h3>
            <form className="flex-col" onSubmit={updateFood}>
                <div className="add-img-upload flex-col">
                    <p>Upload Image</p>
                    <label htmlFor="edit-image">
                        <img src={editImage ? URL.createObjectURL(editImage) : (selectedItem.image || assets.upload_area)} alt="" style={{width:120,height:120,objectFit:'cover'}} />
                    </label>
                    <input onChange={onEditImageChange} type="file" id='edit-image' hidden />
                </div>
                <div className="add-product-name flex-col">
                    <p>Product name</p>
                    <input onChange={onEditChange} value={selectedItem.name} type="text" name='name' placeholder='Type Here' />
                </div>
                <div className="add-product-description flex-col">
                    <p>Product description</p>
                    <textarea onChange={onEditChange} value={selectedItem.description} name="description" rows='6' placeholder='Write content here' required></textarea>
                </div>
                <div className="add-category-price">
                    <div className="add-category flex-col">
                        <p>Product category</p>
                        <select onChange={onEditChange}  name="category" value={selectedItem.category}>
                            <option value="Salad">Salad</option>
                            <option value="Rolls">Rolls</option>
                            <option value="Deserts">Deserts</option>
                            <option value="Sandwich">Sandwich</option>
                            <option value="Cake">Cake</option>
                            <option value="Pure Veg">Pure Veg</option>
                            <option value="Pasta">Pasta</option>
                            <option value="Noodles">Noodles</option>
                        </select>
                    </div>
                    <div className="add-price flex-col">
                        <p>Product price</p>
                        <input onChange={onEditChange} value={selectedItem.price} type="number" name='price' placeholder='₹20'/>
                    </div>
                </div>
                <div style={{display:'flex',gap:12,marginTop:12}}>
                  <button type='submit' className='add-btn'>UPDATE</button>
                  <button type='button' className='add-btn' onClick={closeEdit} style={{background:'#ccc',color:'#000'}}>CANCEL</button>
                </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default List